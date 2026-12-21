import base64
import io
import json
import os
import time
from pathlib import Path
from typing import Dict, List, Literal

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image
from pydantic import BaseModel
from tensorflow import keras

BASE_DIR = Path(__file__).resolve().parent.parent
STATIC_DIR = Path(__file__).resolve().parent / "static"

# --- Project 1 metadata & benchmarks ---
cars_df = pd.read_csv(BASE_DIR / "project1_regression" / "data" / "used_cars.csv")
cars_df["brand"] = cars_df["brand"].replace({
    "hyundi": "hyundai",
    "merc": "mercedes",
    "vw": "volkswagen",
})
cars_df = cars_df[
    (cars_df["engineSize"] > 0)
    & (cars_df["transmission"] != "Other")
    & (cars_df["mpg"] >= 10)
].reset_index(drop=True)

BRAND_MODELS: Dict[str, List[str]] = {
    brand: sorted(group["model"].unique().tolist())
    for brand, group in cars_df.groupby("brand")
}
BRAND_AVG_PRICE: Dict[str, int] = {
    brand: int(round(group["price"].mean()))
    for brand, group in cars_df.groupby("brand")
}
CAR_META = {
    "brands": sorted(BRAND_MODELS.keys()),
    "brand_models": BRAND_MODELS,
    "brand_avg_prices": BRAND_AVG_PRICE,
    "market_avg_price": int(round(cars_df["price"].mean())),
    "market_p95_price": int(round(cars_df["price"].quantile(0.95))),
    "transmissions": sorted(cars_df["transmission"].unique().tolist()),
    "fuel_types": sorted(cars_df["fuelType"].unique().tolist()),
}

# --- Project 2 radar baseline profiles ---
air_df = pd.read_csv(BASE_DIR / "project2_classification" / "data" / "airline_satisfaction.csv")
RADAR_COLS = [
    ("Online boarding", "Boarding"),
    ("Inflight entertainment", "Entertainment"),
    ("Seat comfort", "Comfort"),
    ("On-board service", "Crew"),
    ("Leg room service", "Legroom"),
    ("Cleanliness", "Cleanliness"),
    ("Inflight wifi service", "Wi-Fi"),
]
AIRLINE_PROFILES = {
    "labels": [label for _, label in RADAR_COLS],
    "satisfied": [
        round(float(air_df.loc[air_df["satisfaction"] == "satisfied", col].mean()), 2)
        for col, _ in RADAR_COLS
    ],
    "dissatisfied": [
        round(float(air_df.loc[air_df["satisfaction"] != "satisfied", col].mean()), 2)
        for col, _ in RADAR_COLS
    ],
}

# --- Load trained models once on startup ---
car_model = joblib.load(BASE_DIR / "project1_regression" / "models" / "used_car_xgb.joblib")
airline_model = joblib.load(BASE_DIR / "project2_classification" / "models" / "airline_satisfaction_model.joblib")
rps_svm_bundle = joblib.load(BASE_DIR / "project3_images" / "models" / "rps_model.joblib")
rps_keras_model = keras.models.load_model(BASE_DIR / "project3_images" / "models" / "rps_keras_model.keras")
rps_keras_meta = json.loads(
    (BASE_DIR / "project3_images" / "models" / "rps_keras_meta.json").read_text(encoding="utf-8")
)

RPS_DATA_DIR = BASE_DIR / "project3_images" / "data"

BENCHMARKS = {
    "car": [
        {"model": "XGBoost (tuned)", "score": 0.9579, "display": "0.9579", "detail": "MAE £1,254 · RMSE £1,973", "winner": True},
        {"model": "Random Forest (tuned)", "score": 0.9385, "display": "0.9385", "detail": "MAE £1,408 · RMSE £2,385"},
        {"model": "SVR (tuned)", "score": 0.9332, "display": "0.9332", "detail": "MAE £1,305 · RMSE £2,485"},
        {"model": "Decision Tree", "score": 0.8963, "display": "0.8963", "detail": "MAE £1,859"},
        {"model": "KNN", "score": 0.8923, "display": "0.8923", "detail": "MAE £1,632"},
        {"model": "Linear Regression", "score": 0.8613, "display": "0.8613", "detail": "MAE £2,276"},
        {"model": "Ridge", "score": 0.8570, "display": "0.8570", "detail": "MAE £2,302"},
    ],
    "airline": [
        {"model": "XGBoost (tuned)", "score": 0.9649, "display": "96.49%", "detail": "AUC 0.9955 · F1 0.9590", "winner": True},
        {"model": "HistGradientBoosting (tuned)", "score": 0.9644, "display": "96.44%", "detail": "AUC 0.9954 · F1 0.9583"},
        {"model": "Random Forest (tuned)", "score": 0.9638, "display": "96.38%", "detail": "AUC 0.9947 · F1 0.9576"},
        {"model": "Decision Tree", "score": 0.9462, "display": "94.62%", "detail": "F1 0.9383"},
        {"model": "KNN", "score": 0.9282, "display": "92.82%", "detail": "F1 0.9151"},
        {"model": "Logistic Regression", "score": 0.8741, "display": "87.41%", "detail": "F1 0.8522"},
        {"model": "Naive Bayes", "score": 0.8484, "display": "84.84%", "detail": "F1 0.8242"},
    ],
    "rps": [
        {"model": "MobileNetV2 (Keras, tuned)", "score": 0.9954, "display": "99.54%", "detail": "436 / 438 test · Transfer learning", "winner": True},
        {"model": "EfficientNetB0 (Keras)", "score": 0.9932, "display": "99.32%", "detail": "Transfer learning"},
        {"model": "SVM + PCA (sklearn, tuned)", "score": 0.9840, "display": "98.40%", "detail": "431 / 438 test · 100 PCA dims"},
        {"model": "XGBoost (sklearn)", "score": 0.9703, "display": "97.03%", "detail": "Raw 48×32 RGB pixels"},
        {"model": "Simple CNN (Keras)", "score": 0.9635, "display": "96.35%", "detail": "3 Conv2D blocks from scratch"},
        {"model": "Random Forest (sklearn)", "score": 0.9498, "display": "94.98%", "detail": "Tuned"},
        {"model": "KNN (sklearn)", "score": 0.9498, "display": "94.98%", "detail": "k = 1"},
        {"model": "Logistic Regression", "score": 0.9155, "display": "91.55%", "detail": "Baseline"},
    ],
}

app = FastAPI(title="ML Project Studio")
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


class CarRequest(BaseModel):
    brand: str
    model: str
    year: int
    transmission: str
    mileage: int
    fuelType: str
    tax: float
    mpg: float
    engineSize: float


class AirlineRequest(BaseModel):
    gender: str
    customer_type: str
    age: int
    type_of_travel: str
    travel_class: str
    flight_distance: int
    inflight_wifi: int
    dep_arr_convenient: int
    ease_online_booking: int
    gate_location: int
    food_and_drink: int
    online_boarding: int
    seat_comfort: int
    inflight_entertainment: int
    on_board_service: int
    leg_room_service: int
    baggage_handling: int
    checkin_service: int
    inflight_service: int
    cleanliness: int
    departure_delay: int
    arrival_delay: float


class RpsRequest(BaseModel):
    image: str
    model_choice: Literal["keras", "svm", "both"] = "keras"


@app.get("/")
def serve_home():
    return FileResponse(str(STATIC_DIR / "index.html"))


@app.get("/api/meta")
def get_meta():
    return {
        "car": CAR_META,
        "airline_profiles": AIRLINE_PROFILES,
        "benchmarks": BENCHMARKS,
    }


@app.post("/api/predict/car")
def predict_car(req: CarRequest):
    t0 = time.perf_counter()
    row = pd.DataFrame([{
        "brand": req.brand,
        "model": req.model,
        "year": req.year,
        "transmission": req.transmission,
        "mileage": req.mileage,
        "fuelType": req.fuelType,
        "tax": req.tax,
        "mpg": req.mpg,
        "engineSize": req.engineSize,
    }])
    price = max(0.0, float(car_model.predict(row)[0]))
    brand_avg = BRAND_AVG_PRICE.get(req.brand, CAR_META["market_avg_price"])
    diff_pct = round(((price - brand_avg) / brand_avg) * 100.0, 1) if brand_avg else 0.0
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    return {
        "price": round(price),
        "range_low": round(max(0.0, price - 1254.0)),
        "range_high": round(price + 1254.0),
        "brand_avg": brand_avg,
        "diff_pct": diff_pct,
        "market_avg": CAR_META["market_avg_price"],
        "market_p95": CAR_META["market_p95_price"],
        "model_name": "XGBoost Regressor",
        "latency_ms": round(elapsed_ms, 1),
    }


@app.post("/api/predict/airline")
def predict_airline(req: AirlineRequest):
    t0 = time.perf_counter()
    row = pd.DataFrame([{
        "Gender": req.gender,
        "Customer Type": req.customer_type,
        "Age": req.age,
        "Type of Travel": req.type_of_travel,
        "Class": req.travel_class,
        "Flight Distance": req.flight_distance,
        "Inflight wifi service": req.inflight_wifi,
        "Departure/Arrival time convenient": req.dep_arr_convenient,
        "Ease of Online booking": req.ease_online_booking,
        "Gate location": req.gate_location,
        "Food and drink": req.food_and_drink,
        "Online boarding": req.online_boarding,
        "Seat comfort": req.seat_comfort,
        "Inflight entertainment": req.inflight_entertainment,
        "On-board service": req.on_board_service,
        "Leg room service": req.leg_room_service,
        "Baggage handling": req.baggage_handling,
        "Checkin service": req.checkin_service,
        "Inflight service": req.inflight_service,
        "Cleanliness": req.cleanliness,
        "Departure Delay in Minutes": req.departure_delay,
        "Arrival Delay in Minutes": req.arrival_delay,
    }])
    probs = airline_model.predict_proba(row)[0]
    pred_idx = int(np.argmax(probs))
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    return {
        "label": "Satisfied" if pred_idx == 1 else "Neutral or dissatisfied",
        "satisfied": pred_idx == 1,
        "confidence": round(float(probs[pred_idx]) * 100.0, 1),
        "prob_satisfied": round(float(probs[1]) * 100.0, 1),
        "prob_dissatisfied": round(float(probs[0]) * 100.0, 1),
        "model_name": "XGBoost Classifier",
        "latency_ms": round(elapsed_ms, 1),
    }


def _decode_image(data_url: str) -> Image.Image:
    raw = data_url.split(",", 1)[1] if "," in data_url else data_url
    try:
        img_bytes = base64.b64decode(raw)
        return Image.open(io.BytesIO(img_bytes)).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image data: {exc}") from exc


def _infer_keras(img: Image.Image) -> dict:
    t0 = time.perf_counter()
    size = int(rps_keras_meta["image_size"])
    classes = rps_keras_meta["classes"]
    arr = np.expand_dims(np.array(img.resize((size, size)), dtype=np.float32), axis=0)
    probs = rps_keras_model.predict(arr, verbose=0)[0]
    pred_idx = int(np.argmax(probs))
    scores = {cls: round(float(probs[i]) * 100.0, 1) for i, cls in enumerate(classes)}
    return {
        "prediction": classes[pred_idx],
        "confidence": scores[classes[pred_idx]],
        "scores": scores,
        "model_choice": "keras",
        "model_name": "MobileNetV2 (Keras)",
        "accuracy_note": "99.54% test acc",
        "latency_ms": round((time.perf_counter() - t0) * 1000.0, 1),
    }


def _infer_svm(img: Image.Image) -> dict:
    t0 = time.perf_counter()
    size_wh = tuple(rps_svm_bundle["image_size"])
    classes = rps_svm_bundle["classes"]
    vec = np.array(img.resize(size_wh), dtype=np.float32).flatten().reshape(1, -1) / 255.0
    probs = rps_svm_bundle["model"].predict_proba(vec)[0]
    pred_idx = int(np.argmax(probs))
    scores = {cls: round(float(probs[i]) * 100.0, 1) for i, cls in enumerate(classes)}
    return {
        "prediction": classes[pred_idx],
        "confidence": scores[classes[pred_idx]],
        "scores": scores,
        "model_choice": "svm",
        "model_name": "SVM + PCA (sklearn)",
        "accuracy_note": "98.40% test acc",
        "latency_ms": round((time.perf_counter() - t0) * 1000.0, 1),
    }


@app.post("/api/predict/rps")
def predict_rps(req: RpsRequest):
    img = _decode_image(req.image)
    if req.model_choice == "keras":
        return _infer_keras(img)
    if req.model_choice == "svm":
        return _infer_svm(img)
    return {
        "model_choice": "both",
        "keras": _infer_keras(img),
        "svm": _infer_svm(img),
    }


@app.get("/api/sample/{cls}")
def get_sample_image(cls: str):
    if cls not in ("rock", "paper", "scissors"):
        raise HTTPException(status_code=404, detail="Unknown class")
    folder = RPS_DATA_DIR / cls
    files = sorted(f for f in folder.iterdir() if f.is_file() and f.suffix.lower() in (".png", ".jpg", ".jpeg"))
    if not files:
        raise HTTPException(status_code=404, detail="No sample images found")
    # Pick crisp representative mid-list images
    pick_idx = {"rock": 120, "paper": 25, "scissors": 200}.get(cls, len(files) // 2)
    chosen = files[min(pick_idx, len(files) - 1)]
    b64 = base64.b64encode(chosen.read_bytes()).decode("ascii")
    mime = "image/png" if chosen.suffix.lower() == ".png" else "image/jpeg"
    return {"class": cls, "filename": chosen.name, "data_url": f"data:{mime};base64,{b64}"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
