const RATING_FIELDS = [
  { id: "online_boarding", label: "Online boarding" },
  { id: "inflight_entertainment", label: "Entertainment" },
  { id: "seat_comfort", label: "Seat comfort" },
  { id: "on_board_service", label: "On-board service" },
  { id: "leg_room_service", label: "Leg room" },
  { id: "cleanliness", label: "Cleanliness" },
  { id: "inflight_wifi", label: "Inflight Wi-Fi" },
  { id: "baggage_handling", label: "Baggage handling" },
  { id: "inflight_service", label: "Inflight service" },
  { id: "checkin_service", label: "Check-in service" },
  { id: "food_and_drink", label: "Food & drink" },
  { id: "ease_online_booking", label: "Online booking" },
  { id: "dep_arr_convenient", label: "Flight timing" },
  { id: "gate_location", label: "Gate location" },
];

const RADAR_IDS = [
  "online_boarding",
  "inflight_entertainment",
  "seat_comfort",
  "on_board_service",
  "leg_room_service",
  "cleanliness",
  "inflight_wifi",
];

const CAR_PRESETS = {
  audi: { brand: "audi", model: "A3", year: 2019, transmission: "Automatic", mileage: 15000, fuelType: "Petrol", tax: 145, mpg: 44.1, engineSize: 2.0 },
  ford: { brand: "ford", model: "Fiesta", year: 2017, transmission: "Manual", mileage: 38000, fuelType: "Petrol", tax: 145, mpg: 56.5, engineSize: 1.0 },
  merc: { brand: "mercedes", model: "C Class", year: 2020, transmission: "Semi-Auto", mileage: 9000, fuelType: "Diesel", tax: 145, mpg: 52.3, engineSize: 2.0 },
  bmw: { brand: "bmw", model: "3 Series", year: 2018, transmission: "Automatic", mileage: 28000, fuelType: "Diesel", tax: 145, mpg: 58.9, engineSize: 2.0 },
};

const AIR_PRESETS = {
  business: {
    gender: "Female", customer_type: "Loyal Customer", age: 38,
    type_of_travel: "Business travel", travel_class: "Business",
    flight_distance: 1800, departure_delay: 0, arrival_delay: 0,
    ratings: {
      inflight_wifi: 4, dep_arr_convenient: 4, ease_online_booking: 4, gate_location: 3,
      food_and_drink: 4, online_boarding: 5, seat_comfort: 5, inflight_entertainment: 5,
      on_board_service: 4, leg_room_service: 5, baggage_handling: 4, checkin_service: 4,
      inflight_service: 4, cleanliness: 5,
    },
  },
  mid: {
    gender: "Male", customer_type: "Loyal Customer", age: 34,
    type_of_travel: "Business travel", travel_class: "Eco",
    flight_distance: 950, departure_delay: 12, arrival_delay: 14,
    ratings: {
      inflight_wifi: 3, dep_arr_convenient: 3, ease_online_booking: 3, gate_location: 3,
      food_and_drink: 3, online_boarding: 4, seat_comfort: 3, inflight_entertainment: 3,
      on_board_service: 3, leg_room_service: 3, baggage_handling: 3, checkin_service: 3,
      inflight_service: 3, cleanliness: 4,
    },
  },
  economy: {
    gender: "Male", customer_type: "disloyal Customer", age: 27,
    type_of_travel: "Personal Travel", travel_class: "Eco",
    flight_distance: 620, departure_delay: 48, arrival_delay: 54,
    ratings: {
      inflight_wifi: 2, dep_arr_convenient: 3, ease_online_booking: 2, gate_location: 2,
      food_and_drink: 2, online_boarding: 1, seat_comfort: 2, inflight_entertainment: 2,
      on_board_service: 2, leg_room_service: 2, baggage_handling: 3, checkin_service: 2,
      inflight_service: 3, cleanliness: 2,
    },
  },
};

const GESTURE_SVGS = {
  rock: `<svg viewBox="0 0 48 48" fill="none"><path d="M13 24v-6a3 3 0 0 1 6 0v3m0-4a3 3 0 0 1 6 0v4m0-3a3 3 0 0 1 6 0v4m0-2a3 3 0 0 1 6 0v7c0 8.5-5.5 14-12.5 14S13 33.5 13 25v-1Z" stroke="#c84b31" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  paper: `<svg viewBox="0 0 48 48" fill="none"><path d="M14 27V13a2.5 2.5 0 0 1 5 0v9m0-12a2.5 2.5 0 0 1 5 0v12m0-11a2.5 2.5 0 0 1 5 0v12m0-8a2.5 2.5 0 0 1 5 0v12c0 8-5 13-11 13-4.8 0-8.6-3-10.2-7.8L10.3 25a2.4 2.4 0 0 1 3.7-2.6" stroke="#1c7c66" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  scissors: `<svg viewBox="0 0 48 48" fill="none"><path d="M19 25L14 10a2.6 2.6 0 0 1 5-1.5L23.5 22m2 0L30 8.5a2.6 2.6 0 0 1 5 1.5L29.5 26M14 27c0-2.2 2-3.5 4-2.5l1.5 1m10-3a3 3 0 0 1 5.5 1.5v5c0 7-4.5 11.5-10.5 11.5S14 35.5 14 29v-2Z" stroke="#3b6a9c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

const GESTURE_COLORS = { rock: "#c84b31", paper: "#1c7c66", scissors: "#3b6a9c" };

let meta = null;
let lastPrice = 0;
let priceAnimFrame = null;
let carTimer = null;
let airTimer = null;
let carHistory = [];
let airRatings = {};
let rpsModelChoice = "keras";
let rpsImageDataUrl = null;
let cameraStream = null;
let sampleUrls = {};

// --- Utility: animated currency count-up ---
function animatePrice(el, target) {
  if (priceAnimFrame) cancelAnimationFrame(priceAnimFrame);
  const start = lastPrice || target;
  const startTime = performance.now();
  const duration = 380;
  function tick(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(start + (target - start) * eased);
    el.textContent = `£${val.toLocaleString()}`;
    if (t < 1) {
      priceAnimFrame = requestAnimationFrame(tick);
    } else {
      lastPrice = target;
    }
  }
  priceAnimFrame = requestAnimationFrame(tick);
}

// --- Module cards (tabs) ---
document.querySelectorAll(".module-card").forEach((card) => {
  card.addEventListener("click", () => {
    closeAllSelects();
    const target = card.dataset.tab;
    document.querySelectorAll(".module-card").forEach((c) => {
      const active = c === card;
      c.classList.toggle("active", active);
      c.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".panel").forEach((p) => {
      p.classList.toggle("active", p.id === `panel-${target}`);
    });
    if (target !== "rps") stopCamera();
  });
});

// --- Benchmarks drawer ---
const drawer = document.getElementById("benchmarks-drawer");
const backdrop = document.getElementById("drawer-backdrop");

function openDrawer() {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
  renderBenchmarks("car");
}

function closeDrawer() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
}

function renderBenchmarks(key) {
  document.querySelectorAll(".dtab").forEach((b) => b.classList.toggle("active", b.dataset.bench === key));
  const rows = meta.benchmarks[key] || [];
  const list = document.getElementById("bench-list");
  const minScore = key === "airline" ? 0.8 : key === "car" ? 0.8 : 0.88;
  list.innerHTML = rows
    .map((r) => {
      const pct = Math.max(6, Math.min(100, ((r.score - minScore) / (1 - minScore)) * 100));
      return `
        <div class="bench-row ${r.winner ? "winner" : ""}">
          <div class="bench-head">
            <span class="bench-name">${r.model}</span>
            <span class="bench-score mono">${r.display}</span>
          </div>
          <div class="bench-detail">${r.detail}</div>
          <div class="bench-track"><div class="bench-fill" style="width:${pct.toFixed(1)}%"></div></div>
        </div>`;
    })
    .join("");
}

document.getElementById("btn-open-benchmarks").addEventListener("click", openDrawer);
document.getElementById("btn-close-benchmarks").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);
document.querySelectorAll(".dtab").forEach((b) => b.addEventListener("click", () => renderBenchmarks(b.dataset.bench)));

// --- Custom Animated Dropdowns ---
const customSelectMap = new WeakMap();

function closeAllSelects(except = null) {
  document.querySelectorAll(".custom-select.open").forEach((wrap) => {
    if (wrap !== except) {
      wrap.classList.remove("open");
      wrap.querySelector(".cs-trigger")?.setAttribute("aria-expanded", "false");
    }
  });
}

function renderCustomOptions(selectEl) {
  const entry = customSelectMap.get(selectEl);
  if (!entry) return;
  const { labelEl, menuEl, wrap } = entry;
  const selectedOpt = selectEl.options[selectEl.selectedIndex];
  labelEl.textContent = selectedOpt ? selectedOpt.textContent : "";

  menuEl.innerHTML = "";
  Array.from(selectEl.options).forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cs-option" + (opt.value === selectEl.value ? " selected" : "");
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(opt.value === selectEl.value));
    btn.dataset.value = opt.value;
    // Subtle stagger capped so long lists open fast
    btn.style.transitionDelay = `${Math.min(idx, 8) * 18}ms`;
    btn.innerHTML = `
      <span>${opt.textContent}</span>
      <svg class="cs-check" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (selectEl.value !== opt.value) {
        selectEl.value = opt.value;
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));
      }
      renderCustomOptions(selectEl);
      wrap.classList.remove("open");
      entry.triggerEl.setAttribute("aria-expanded", "false");
      entry.triggerEl.focus();
    });
    menuEl.appendChild(btn);
  });
}

function syncCustomSelect(selectEl) {
  renderCustomOptions(selectEl);
}

function upgradeSelect(selectEl) {
  if (customSelectMap.has(selectEl)) {
    renderCustomOptions(selectEl);
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "custom-select";
  selectEl.parentNode.insertBefore(wrap, selectEl);
  wrap.appendChild(selectEl);
  selectEl.classList.add("cs-native");
  selectEl.tabIndex = -1;

  const triggerEl = document.createElement("button");
  triggerEl.type = "button";
  triggerEl.className = "cs-trigger";
  triggerEl.setAttribute("aria-haspopup", "listbox");
  triggerEl.setAttribute("aria-expanded", "false");
  triggerEl.innerHTML = `
    <span class="cs-label"></span>
    <svg class="cs-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 6L8 10.5L12.5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const menuEl = document.createElement("div");
  menuEl.className = "cs-menu";
  menuEl.setAttribute("role", "listbox");

  wrap.appendChild(triggerEl);
  wrap.appendChild(menuEl);

  const labelEl = triggerEl.querySelector(".cs-label");
  customSelectMap.set(selectEl, { wrap, triggerEl, labelEl, menuEl });

  const openMenu = () => {
    closeAllSelects(wrap);
    wrap.classList.add("open");
    triggerEl.setAttribute("aria-expanded", "true");
    const active = menuEl.querySelector(".cs-option.selected");
    if (active) active.scrollIntoView({ block: "nearest" });
  };

  triggerEl.addEventListener("click", (e) => {
    e.stopPropagation();
    if (wrap.classList.contains("open")) {
      wrap.classList.remove("open");
      triggerEl.setAttribute("aria-expanded", "false");
    } else {
      openMenu();
    }
  });

  triggerEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!wrap.classList.contains("open")) {
        openMenu();
        return;
      }
      const opts = Array.from(menuEl.querySelectorAll(".cs-option"));
      let idx = opts.findIndex((o) => o.classList.contains("focused"));
      if (idx < 0) idx = opts.findIndex((o) => o.classList.contains("selected"));
      opts.forEach((o) => o.classList.remove("focused"));
      idx = e.key === "ArrowDown" ? (idx + 1) % opts.length : (idx - 1 + opts.length) % opts.length;
      opts[idx].classList.add("focused");
      opts[idx].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" || e.key === " ") {
      if (wrap.classList.contains("open")) {
        const focused = menuEl.querySelector(".cs-option.focused");
        if (focused) {
          e.preventDefault();
          focused.click();
        }
      }
    } else if (e.key === "Escape") {
      wrap.classList.remove("open");
      triggerEl.setAttribute("aria-expanded", "false");
    }
  });

  renderCustomOptions(selectEl);
}

document.addEventListener("click", () => closeAllSelects());

// --- Car tab ---
function fillSelect(el, items, value) {
  el.innerHTML = items.map((i) => `<option value="${i}">${i}</option>`).join("");
  if (value && items.includes(value)) el.value = value;
  syncCustomSelect(el);
}

function updateCarModels(selectedModel) {
  const brand = document.getElementById("car-brand").value;
  const models = meta.car.brand_models[brand] || [];
  fillSelect(document.getElementById("car-model"), models, selectedModel || models[0]);
}

function syncCarSliderLabels() {
  document.getElementById("car-year-val").textContent = document.getElementById("car-year").value;
  document.getElementById("car-mileage-val").textContent = `${Number(document.getElementById("car-mileage").value).toLocaleString()} mi`;
  document.getElementById("car-engine-val").textContent = `${Number(document.getElementById("car-engine").value).toFixed(1)} L`;
  document.getElementById("car-mpg-val").textContent = `${Number(document.getElementById("car-mpg").value).toFixed(1)} mpg`;
  document.getElementById("car-tax-val").textContent = `£${document.getElementById("car-tax").value}`;
}

function pushCarHistory(payload, price) {
  const key = `${payload.year} ${payload.brand} ${payload.model} · ${Math.round(payload.mileage / 1000)}k mi`;
  carHistory = carHistory.filter((item) => item.key !== key);
  carHistory.unshift({ key, title: `${payload.year} ${payload.brand[0].toUpperCase()}${payload.brand.slice(1)} ${payload.model}`, meta: `${payload.transmission} · ${Math.round(payload.mileage / 1000)}k mi`, price });
  carHistory = carHistory.slice(0, 3);
  document.getElementById("car-history-wrap").hidden = false;
  document.getElementById("car-history").innerHTML = carHistory
    .map((h) => `<div class="history-item"><div class="h-title">${h.title}</div><div class="h-meta">${h.meta}</div><div class="h-price mono">£${h.price.toLocaleString()}</div></div>`)
    .join("");
}

function scheduleCarPredict(recordHistory = false) {
  syncCarSliderLabels();
  clearTimeout(carTimer);
  carTimer = setTimeout(() => runCarPrediction(recordHistory), 90);
}

async function runCarPrediction(recordHistory = false) {
  const payload = {
    brand: document.getElementById("car-brand").value,
    model: document.getElementById("car-model").value,
    year: Number(document.getElementById("car-year").value),
    transmission: document.getElementById("car-transmission").value,
    mileage: Number(document.getElementById("car-mileage").value),
    fuelType: document.getElementById("car-fuel").value,
    tax: Number(document.getElementById("car-tax").value),
    mpg: Number(document.getElementById("car-mpg").value),
    engineSize: Number(document.getElementById("car-engine").value),
  };

  try {
    const res = await fetch("/api/predict/car", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return;

    animatePrice(document.getElementById("car-price"), data.price);
    document.getElementById("car-latency").textContent = `${data.latency_ms} ms`;
    document.getElementById("car-window").textContent = `£${data.range_low.toLocaleString()} – £${data.range_high.toLocaleString()}`;

    const sign = data.diff_pct >= 0 ? "+" : "";
    document.getElementById("car-delta").textContent = `${sign}${data.diff_pct}% vs ${payload.brand} avg`;
    document.getElementById("car-brand-avg-label").textContent = `${payload.brand[0].toUpperCase()}${payload.brand.slice(1)} brand average`;
    document.getElementById("car-brand-avg").textContent = `£${data.brand_avg.toLocaleString()}`;

    // Arc gauge (max mapped to ~£45k for visual spread)
    const maxGauge = 45000;
    const ratio = Math.max(0.03, Math.min(1, data.price / maxGauge));
    document.getElementById("car-gauge-arc").style.strokeDashoffset = String(320.5 * (1 - ratio));

    // Brand vs car comparison bar
    const maxBar = Math.max(data.price, data.brand_avg, 25000) * 1.15;
    document.getElementById("car-vs-fill").style.width = `${Math.min(100, (data.price / maxBar) * 100)}%`;
    document.getElementById("car-vs-avg-pin").style.left = `${Math.min(98, (data.brand_avg / maxBar) * 100)}%`;

    if (recordHistory) pushCarHistory(payload, data.price);
  } catch (e) {
    console.error(e);
  }
}

function applyCarPreset(key) {
  const p = CAR_PRESETS[key];
  document.getElementById("car-brand").value = p.brand;
  syncCustomSelect(document.getElementById("car-brand"));
  updateCarModels(p.model);
  document.getElementById("car-transmission").value = p.transmission;
  syncCustomSelect(document.getElementById("car-transmission"));
  document.getElementById("car-fuel").value = p.fuelType;
  syncCustomSelect(document.getElementById("car-fuel"));
  document.getElementById("car-year").value = p.year;
  document.getElementById("car-mileage").value = p.mileage;
  document.getElementById("car-tax").value = p.tax;
  document.getElementById("car-mpg").value = p.mpg;
  document.getElementById("car-engine").value = p.engineSize;
  syncCarSliderLabels();
  runCarPrediction(true);
}

document.getElementById("car-brand").addEventListener("change", () => { updateCarModels(); scheduleCarPredict(true); });
["car-model", "car-transmission", "car-fuel"].forEach((id) => {
  document.getElementById(id).addEventListener("change", () => scheduleCarPredict(true));
});
["car-year", "car-mileage", "car-engine", "car-mpg", "car-tax"].forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => scheduleCarPredict(false));
  el.addEventListener("change", () => runCarPrediction(true));
});
document.querySelectorAll("[data-car-preset]").forEach((btn) => {
  btn.addEventListener("click", () => applyCarPreset(btn.dataset.carPreset));
});

// --- Airline tab: pill ratings + live SVG radar ---
function buildRatingPills() {
  const grid = document.getElementById("ratings-grid");
  grid.innerHTML = RATING_FIELDS.map(
    (f) => `
      <div class="pill-row">
        <span class="pill-name" title="${f.label}">${f.label}</span>
        <div class="pill-group" data-field="${f.id}">
          ${[0, 1, 2, 3, 4, 5].map((v) => `<button type="button" class="rate-pill" data-val="${v}">${v}</button>`).join("")}
        </div>
      </div>`
  ).join("");

  grid.querySelectorAll(".rate-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      const field = btn.parentElement.dataset.field;
      const val = Number(btn.dataset.val);
      airRatings[field] = val;
      refreshPillUI(field);
      scheduleAirPredict();
    });
  });
}

function refreshPillUI(field) {
  const val = airRatings[field];
  document.querySelectorAll(`.pill-group[data-field="${field}"] .rate-pill`).forEach((b) => {
    const bv = Number(b.dataset.val);
    b.classList.remove("active", "active-low");
    if (bv === val) b.classList.add(val >= 4 ? "active" : "active-low");
  });
}

function renderRadar() {
  const svg = document.getElementById("air-radar");
  const prof = meta.airline_profiles;
  const labels = prof.labels;
  const n = labels.length;
  const cx = 150, cy = 132, rMax = 86;

  const pt = (val, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const r = (val / 5) * rMax;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };
  const poly = (vals) => vals.map((v, i) => pt(v, i).map((c) => c.toFixed(1)).join(",")).join(" ");

  const rings = [1, 2, 3, 4, 5]
    .map((lvl) => `<polygon points="${poly(Array(n).fill(lvl))}" fill="none" stroke="rgba(22,24,29,0.1)" stroke-width="1"/>`)
    .join("");
  const spokes = labels
    .map((_, i) => {
      const [x, y] = pt(5, i);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(22,24,29,0.1)"/>`;
    })
    .join("");
  const textLabels = labels
    .map((lbl, i) => {
      const [x, y] = pt(6.15, i);
      return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" fill="#535964" font-size="9.5" font-weight="500" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif">${lbl}</text>`;
    })
    .join("");

  const userVals = RADAR_IDS.map((id) => airRatings[id] ?? 3);

  svg.innerHTML = `
    ${rings}${spokes}
    <polygon points="${poly(prof.dissatisfied)}" fill="rgba(196,118,38,0.12)" stroke="#c47626" stroke-width="1.3" stroke-dasharray="3 3"/>
    <polygon points="${poly(prof.satisfied)}" fill="rgba(28,124,102,0.14)" stroke="#1c7c66" stroke-width="1.4"/>
    <polygon points="${poly(userVals)}" fill="rgba(22,24,29,0.1)" stroke="#16181d" stroke-width="2"/>
    ${userVals.map((v, i) => {
      const [x, y] = pt(v, i);
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#16181d"/>`;
    }).join("")}
    ${textLabels}
  `;
}

function scheduleAirPredict() {
  renderRadar();
  clearTimeout(airTimer);
  airTimer = setTimeout(runAirlinePrediction, 90);
}

async function runAirlinePrediction() {
  const payload = {
    gender: document.getElementById("air-gender").value,
    customer_type: document.getElementById("air-customer").value,
    age: Number(document.getElementById("air-age").value),
    type_of_travel: document.getElementById("air-travel").value,
    travel_class: document.getElementById("air-class").value,
    flight_distance: Number(document.getElementById("air-distance").value),
    departure_delay: Number(document.getElementById("air-dep-delay").value),
    arrival_delay: Number(document.getElementById("air-arr-delay").value),
  };
  RATING_FIELDS.forEach((f) => { payload[f.id] = airRatings[f.id] ?? 3; });

  try {
    const res = await fetch("/api/predict/airline", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return;

    const vEl = document.getElementById("air-verdict");
    vEl.textContent = data.label;
    vEl.classList.toggle("is-good", data.satisfied);
    vEl.classList.toggle("is-warn", !data.satisfied);

    document.getElementById("air-prob-sat").textContent = `${data.prob_satisfied.toFixed(1)}%`;
    document.getElementById("air-prob-dis").textContent = `${data.prob_dissatisfied.toFixed(1)}%`;
    document.getElementById("air-bar-sat").style.width = `${data.prob_satisfied}%`;
    document.getElementById("air-bar-dis").style.width = `${data.prob_dissatisfied}%`;
    document.getElementById("air-latency").textContent = `${data.latency_ms} ms`;
  } catch (e) {
    console.error(e);
  }
}

function applyAirPreset(key) {
  const p = AIR_PRESETS[key];
  document.getElementById("air-gender").value = p.gender;
  document.getElementById("air-customer").value = p.customer_type;
  document.getElementById("air-travel").value = p.type_of_travel;
  document.getElementById("air-class").value = p.travel_class;
  ["air-gender", "air-customer", "air-travel", "air-class"].forEach((id) => {
    syncCustomSelect(document.getElementById(id));
  });
  document.getElementById("air-age").value = p.age;
  document.getElementById("air-distance").value = p.flight_distance;
  document.getElementById("air-dep-delay").value = p.departure_delay;
  document.getElementById("air-arr-delay").value = p.arrival_delay;
  airRatings = { ...p.ratings };
  RATING_FIELDS.forEach((f) => refreshPillUI(f.id));
  renderRadar();
  runAirlinePrediction();
}

["air-gender", "air-customer", "air-travel", "air-class", "air-age", "air-distance", "air-dep-delay", "air-arr-delay"].forEach((id) => {
  document.getElementById(id).addEventListener("change", scheduleAirPredict);
  document.getElementById(id).addEventListener("input", scheduleAirPredict);
});
document.querySelectorAll("[data-air-preset]").forEach((btn) => {
  btn.addEventListener("click", () => applyAirPreset(btn.dataset.airPreset));
});

// --- Vision (RPS) tab ---
document.querySelectorAll("#rps-model-switch .mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    rpsModelChoice = btn.dataset.model;
    document.querySelectorAll("#rps-model-switch .mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.getElementById("rps-single-view").hidden = rpsModelChoice === "both";
    document.getElementById("rps-compare-view").hidden = rpsModelChoice !== "both";
    if (rpsModelChoice !== "both") {
      document.getElementById("rps-active-model").textContent =
        rpsModelChoice === "keras" ? "MobileNetV2 (Keras)" : "SVM + PCA (sklearn)";
    }
    if (rpsImageDataUrl) runRpsPrediction();
  });
});

function setSourceView(source) {
  document.querySelectorAll(".src-tab").forEach((b) => b.classList.toggle("active", b.dataset.source === source));
  document.getElementById("rps-upload-view").hidden = source !== "upload";
  document.getElementById("rps-camera-view").hidden = source !== "camera";
  if (source !== "camera") stopCamera();
}
document.querySelectorAll(".src-tab").forEach((btn) => btn.addEventListener("click", () => setSourceView(btn.dataset.source)));

function showPreview(dataUrl) {
  rpsImageDataUrl = dataUrl;
  const img = document.getElementById("rps-preview-img");
  img.src = dataUrl;
  img.hidden = false;
  document.getElementById("dropzone-empty").hidden = true;
}

function handleFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    setSourceView("upload");
    showPreview(e.target.result);
    runRpsPrediction();
  };
  reader.readAsDataURL(file);
}

const fileInput = document.getElementById("rps-file-input");
const dropzone = document.getElementById("rps-dropzone");
fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
["dragenter", "dragover"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("dragover"); }));
["dragleave", "drop"].forEach((ev) => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("dragover"); }));
dropzone.addEventListener("drop", (e) => handleFile(e.dataTransfer.files[0]));

async function loadSamples() {
  for (const cls of ["rock", "paper", "scissors"]) {
    try {
      const res = await fetch(`/api/sample/${cls}`);
      const data = await res.json();
      if (res.ok) {
        sampleUrls[cls] = data.data_url;
        document.getElementById(`thumb-${cls}`).src = data.data_url;
      }
    } catch (e) {
      console.error(e);
    }
  }
}

document.querySelectorAll("[data-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cls = btn.dataset.sample;
    if (!sampleUrls[cls]) return;
    setSourceView("upload");
    showPreview(sampleUrls[cls]);
    runRpsPrediction();
  });
});

// Camera controls
const videoEl = document.getElementById("rps-video");
const camMsg = document.getElementById("camera-msg");
const startCamBtn = document.getElementById("btn-start-cam");
const stopCamBtn = document.getElementById("btn-stop-cam");
const captureBtn = document.getElementById("btn-capture");

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    camMsg.textContent = "Camera API is unavailable in this browser. Upload a photo instead.";
    camMsg.hidden = false;
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    videoEl.srcObject = cameraStream;
    camMsg.hidden = true;
    startCamBtn.hidden = true;
    stopCamBtn.hidden = false;
    captureBtn.disabled = false;
  } catch (e) {
    camMsg.textContent = "Camera permission blocked. Check browser settings or upload a photo.";
    camMsg.hidden = false;
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((t) => t.stop());
    cameraStream = null;
  }
  videoEl.srcObject = null;
  camMsg.textContent = "Camera paused — click Start Camera below";
  camMsg.hidden = false;
  startCamBtn.hidden = false;
  stopCamBtn.hidden = true;
  captureBtn.disabled = true;
}

startCamBtn.addEventListener("click", startCamera);
stopCamBtn.addEventListener("click", stopCamera);

captureBtn.addEventListener("click", () => {
  if (!cameraStream || !videoEl.videoWidth) return;
  const flash = document.getElementById("cam-flash");
  flash.classList.remove("flash");
  void flash.offsetWidth;
  flash.classList.add("flash");

  const canvas = document.getElementById("rps-canvas");
  canvas.width = videoEl.videoWidth;
  canvas.height = videoEl.videoHeight;
  const ctx = canvas.getContext("2d");
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
  rpsImageDataUrl = canvas.toDataURL("image/png");
  runRpsPrediction();
});

function renderRpsCompareCard(d) {
  const color = GESTURE_COLORS[d.prediction] || "#f5f2eb";
  const barCls = { rock: "fill-accent", paper: "fill-teal", scissors: "fill-sky" };
  return `
    <div class="cmp-box">
      <div class="cmp-top">
        <span class="cmp-model">${d.model_name}</span>
        <span class="cmp-lat mono">${d.latency_ms} ms</span>
      </div>
      <div class="cmp-verdict">
        <span class="cmp-class" style="color:${color}">${d.prediction}</span>
        <span class="cmp-conf mono">${d.confidence.toFixed(1)}%</span>
      </div>
      <div class="dual-prob" style="margin-top:0;gap:7px">
        ${["rock", "paper", "scissors"].map((cls) => `
          <div class="prob-line">
            <div class="prob-meta" style="font-size:0.74rem;margin-bottom:3px"><span>${cls[0].toUpperCase()}${cls.slice(1)}</span><span class="mono">${(d.scores[cls] ?? 0).toFixed(1)}%</span></div>
            <div class="bar-track" style="height:5px"><div class="bar-fill ${barCls[cls]}" style="width:${d.scores[cls] ?? 0}%"></div></div>
          </div>`).join("")}
      </div>
    </div>`;
}

async function runRpsPrediction() {
  if (!rpsImageDataUrl) return;
  try {
    const res = await fetch("/api/predict/rps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: rpsImageDataUrl, model_choice: rpsModelChoice }),
    });
    const data = await res.json();
    if (!res.ok) return;

    if (data.model_choice === "both") {
      const agree = data.keras.prediction === data.svm.prediction;
      const badge = document.getElementById("rps-agree-badge");
      badge.textContent = agree ? "Models agree" : "Disagree";
      badge.style.color = agree ? "#166e59" : "#b5651d";
      document.getElementById("rps-compare-stack").innerHTML =
        renderRpsCompareCard(data.keras) + renderRpsCompareCard(data.svm);
      return;
    }

    document.getElementById("rps-active-model").textContent = data.model_name;
    document.getElementById("rps-latency").textContent = `${data.latency_ms} ms`;
    document.getElementById("rps-verdict").textContent = data.prediction;
    document.getElementById("rps-conf").textContent = `${data.confidence.toFixed(1)}% · ${data.accuracy_note}`;
    document.getElementById("rps-icon").innerHTML = GESTURE_SVGS[data.prediction] || "";

    const ring = document.getElementById("rps-ring-fill");
    ring.style.stroke = GESTURE_COLORS[data.prediction] || "#6fa3dc";
    ring.style.strokeDashoffset = String(301.6 * (1 - data.confidence / 100));

    ["rock", "paper", "scissors"].forEach((cls) => {
      const pct = data.scores[cls] ?? 0;
      document.getElementById(`rps-pct-${cls}`).textContent = `${pct.toFixed(1)}%`;
      document.getElementById(`rps-bar-${cls}`).style.width = `${pct}%`;
    });
  } catch (e) {
    console.error(e);
  }
}

// --- Boot ---
async function init() {
  buildRatingPills();
  const res = await fetch("/api/meta");
  meta = await res.json();

  fillSelect(document.getElementById("car-brand"), meta.car.brands, "audi");
  updateCarModels("A3");
  fillSelect(document.getElementById("car-transmission"), meta.car.transmissions, "Automatic");
  fillSelect(document.getElementById("car-fuel"), meta.car.fuel_types, "Petrol");

  document.querySelectorAll("select").forEach(upgradeSelect);

  applyCarPreset("audi");
  applyAirPreset("business");
  await loadSamples();
}

init();
