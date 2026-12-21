# Machine Learning Project 2026

Three supervised learning projects (regression, structured classification, and image classification) plus a web app (**ML Atelier**) serving all trained models.

## Projects Summary

| Project | Task | Dataset | Winning Model | Test Score |
|---|---|---|---|---|
| **1. UK Used Car Prices** | Regression | `tc-llm/used-car-price-uk-dataset` (10,750 cleaned rows) | Tuned `XGBRegressor` | R² **0.9579** · MAE **£1,254** · RMSE **£1,973** |
| **2. Airline Passenger Satisfaction** | Binary Classification | `drukeroni/airline-satisfaction-analysis` (129,880 rows) | Tuned `XGBClassifier` | Acc **96.49%** · F1 **0.9590** · AUC **0.9955** |
| **3. Rock-Paper-Scissors** | Image Classification | `lukmanprasetyo/rockpaperscissors` (2,188 RGB images) | Tuned `MobileNetV2` (Keras) | Acc **99.54%** (`436 / 438`) |

*(Project 3 also includes a separate scikit-learn notebook reaching **98.40%** with `SVM + PCA`, and the web app lets you switch between both or compare them side-by-side.)*

## Repository Structure

```text
.
├── project1_regression/
│   ├── data/used_cars.csv
│   ├── models/used_car_xgb.joblib
│   └── project1_used_car_prices.ipynb
├── project2_classification/
│   ├── data/airline_satisfaction.csv
│   ├── models/airline_satisfaction_model.joblib
│   └── project2_airline_satisfaction.ipynb
├── project3_images/
│   ├── data/{rock,paper,scissors}/
│   ├── models/
│   │   ├── rps_keras_model.keras
│   │   ├── rps_keras_meta.json
│   │   └── rps_model.joblib
│   ├── project3_rock_paper_scissors.ipynb
│   └── project3_rps_keras.ipynb
├── deployment/
│   ├── app.py
│   └── static/{index.html,styles.css,app.js}
├── requirements.txt
└── Machine_Learning_Project_2026_.pdf
```

## Setup & Run the Web App

```bash
pip install -r requirements.txt
python deployment/app.py
```

Then open **http://127.0.0.1:8000** in your browser.

Features in the app:
- **Car Price:** live sliders, filtered brand/model dropdowns, animated valuation gauge, brand-average comparison, recent comparisons strip.
- **Airline Satisfaction:** tactile 0–5 service rating pills, live probability bars, SVG radar chart vs average satisfied/dissatisfied passengers.
- **Rock-Paper-Scissors:** drag-and-drop image upload, live webcam capture, dataset sample thumbnails, and a **MobileNetV2 / SVM + PCA / Compare Both** switch.
- **Benchmarks Drawer:** test-set leaderboards for all 3 projects right inside the app.
