/* =====================================================================
   script.js  (VayuPredict - Frontend logic)
   ---------------------------------------------------------------------
   Sections:
     1. Settings and constants
     2. Small helpers (CPCB formula, colours)
     3. Gauge and colour scale (SVG)
     4. Sliders and presets
     5. Calling the backend (with offline fallback)
     6. Showing results
     7. Live CPCB data
     8. Historical analysis tab
     9. Prediction history (localStorage)
    10. Tabs and start-up
   ===================================================================== */

// ---------------------------------------------------------------------
// 1. SETTINGS AND CONSTANTS
// ---------------------------------------------------------------------
const API_BASE = "http://127.0.0.1:8000";     // FastAPI server address
const HISTORY_KEY = "vayupredict_history";    // localStorage key
let backendOnline = false;                     // set by checkBackend()
let lastLiveData = null;                       // last /live-aqi response
let currentSource = "Manual";                  // "Manual" or "Live: <station>"
let shownAqi = 0;                              // number currently on screen (for count-up animation)

// Each pollutant: key, label, unit, slider max, step
const POLLUTANTS = [
  { key: "pm25", label: "PM2.5", unit: "µg/m³", max: 500, step: 1 },
  { key: "pm10", label: "PM10", unit: "µg/m³", max: 600, step: 1 },
  { key: "no2", label: "NO₂", unit: "µg/m³", max: 400, step: 1 },
  { key: "so2", label: "SO₂", unit: "µg/m³", max: 200, step: 1 },
  { key: "co", label: "CO", unit: "mg/m³", max: 20, step: 0.1 },
  { key: "o3", label: "O₃", unit: "µg/m³", max: 300, step: 1 },
];

// Plain-English explanation shown for the prominent pollutant
const POLLUTANT_INFO = {
  "PM2.5": "Fine particles from vehicle exhaust and burning of crop residue, wood and waste. Small enough to reach deep into the lungs and blood.",
  "PM10": "Coarse dust from roads, construction sites and open soil. Irritates the nose, throat and lungs.",
  "NO2": "Gas mainly from vehicle engines and power plants. Rises during heavy traffic hours.",
  "SO2": "Gas from burning coal and industrial fuels. Can trigger asthma attacks.",
  "CO": "Gas from incomplete burning of fuel in vehicles and stoves. Reduces oxygen in the blood.",
  "O3": "Ground-level ozone forms when sunlight reacts with vehicle and factory gases. Highest on sunny afternoons.",
};

// Demo presets (typical Indian city values)
const PRESETS = {
  clean: { pm25: 20, pm10: 40, no2: 15, so2: 8, co: 0.5, o3: 30 },
  moderate: { pm25: 75, pm10: 140, no2: 45, so2: 15, co: 1.4, o3: 60 },
  severe: { pm25: 320, pm10: 450, no2: 110, so2: 25, co: 3.2, o3: 40 },
};

// CPCB breakpoints [C_low, C_high, I_low, I_high]; same as backend/aqi_utils.py
const BREAKPOINTS = {
  pm25: [[0, 30, 0, 50], [31, 60, 51, 100], [61, 90, 101, 200], [91, 120, 201, 300], [121, 250, 301, 400], [251, 500, 401, 500]],
  pm10: [[0, 50, 0, 50], [51, 100, 51, 100], [101, 250, 101, 200], [251, 350, 201, 300], [351, 430, 301, 400], [431, 600, 401, 500]],
  no2: [[0, 40, 0, 50], [41, 80, 51, 100], [81, 180, 101, 200], [181, 280, 201, 300], [281, 400, 301, 400], [401, 800, 401, 500]],
  so2: [[0, 40, 0, 50], [41, 80, 51, 100], [81, 380, 101, 200], [381, 800, 201, 300], [801, 1600, 301, 400], [1601, 2400, 401, 500]],
  co: [[0, 1, 0, 50], [1.1, 2, 51, 100], [2.1, 10, 101, 200], [10.1, 17, 201, 300], [17.1, 34, 301, 400], [34.1, 50, 401, 500]],
  o3: [[0, 50, 0, 50], [51, 100, 51, 100], [101, 168, 101, 200], [169, 208, 201, 300], [209, 748, 301, 400], [749, 1000, 401, 500]],
};

// [upper AQI limit, name, official CPCB colour]
const CATEGORIES = [
  [50, "Good", "#00B050"], [100, "Satisfactory", "#92D050"], [200, "Moderate", "#FFFF00"],
  [300, "Poor", "#FF9900"], [400, "Very Poor", "#FF0000"], [500, "Severe", "#C00000"],
];

// Used only in offline mode (backend has the same text)
const ADVISORIES = {
  "Good": ["Air is clean. Enjoy outdoor walks, cycling and sports as usual.",
    "All outdoor activities, PT periods and sports practice can go ahead normally.",
    "No special precautions needed. Keep regular medicines handy as usual."],
  "Satisfactory": ["Air is acceptable. Very sensitive people may feel minor breathing discomfort.",
    "Outdoor activities are fine. Keep water available and watch students with asthma.",
    "Asthma and heart patients should carry their inhaler or medicines when going out."],
  "Moderate": ["Reduce long or heavy outdoor exercise. Prefer morning walks after sunrise, not at dawn.",
    "Shorten long outdoor sessions (over 1 hour). Move intense drills indoors if possible.",
    "Children, elderly and lung/heart patients should limit time outdoors and avoid busy roads."],
  "Poor": ["Avoid outdoor jogging. Wear an N95 mask on busy roads. Keep windows closed at peak traffic hours.",
    "Cancel outdoor sports and assemblies. Hold PT indoors. Inform parents of students with asthma.",
    "Stay indoors as much as possible. Keep rescue inhaler ready. Use an air purifier if available."],
  "Very Poor": ["Avoid all outdoor exercise. Wear N95 mask outdoors. Use public transport to cut emissions.",
    "No outdoor activities at all. Keep classroom windows shut. Consider staggered or online classes.",
    "Do not go outside unless essential. Watch for breathlessness or chest pain and consult a doctor."],
  "Severe": ["Health emergency level. Stay indoors, avoid all physical exertion outdoors, wear N95 if you must step out.",
    "Follow GRAP orders; suspend physical classes if directed. No outdoor movement of students.",
    "Stay indoors in a clean-air room. Seek medical help immediately for breathing difficulty or chest pain."],
};

// Sample analysis shown only when the backend is offline
const FALLBACK_ANALYSIS = {
  data_source: "Sample demo data (backend offline)",
  total_records: 14063,
  monthly_avg: { labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    values: [142.5, 136.5, 113.3, 81.8, 56.5, 37.9, 36.1, 37.8, 50.9, 77.0, 110.5, 137.7] },
  seasonal_avg: { "Winter": 139.1, "Summer": 83.9, "Monsoon": 40.5, "Post-Monsoon": 93.5 },
  feature_importance: { pm25: 0.6715, pm10: 0.3044, no2: 0.0102, so2: 0.0011, co: 0.0045, o3: 0.0084 },
  model_comparison: [{ model: "Linear Regression", mae: 12.1, rmse: 18.06, r2: 0.9164 },
    { model: "Random Forest", mae: 3.51, rmse: 5.37, r2: 0.9926 }],
  best_model: "Random Forest",
};

// ---------------------------------------------------------------------
// 2. HELPERS
// ---------------------------------------------------------------------
const $ = id => document.getElementById(id);

// CPCB sub-index by linear interpolation inside the matching band
function subIndex(key, value) {
  for (const [cLo, cHi, iLo, iHi] of BREAKPOINTS[key]) {
    if (value <= cHi) {
      const v = Math.max(value, cLo);
      return Math.round(((iHi - iLo) / (cHi - cLo)) * (v - cLo) + iLo);
    }
  }
  return 500;
}

function getCategory(aqi) {
  for (const [upper, name, color] of CATEGORIES) if (aqi <= upper) return [name, color];
  return ["Severe", "#C00000"];
}

// Light colours (yellow, light green, orange) need dark text
function textOn(color) {
  return ["#FFFF00", "#92D050", "#FF9900"].includes(color) ? "#1e293b" : "#ffffff";
}

// Remove subscript characters so "NO₂" matches "NO2" from the backend
const plainLabel = s => s.replace("₂", "2").replace("₃", "3");

// ---------------------------------------------------------------------
// 3. GAUGE AND SCALE (SVG)
// ---------------------------------------------------------------------
const G = { cx: 130, cy: 130, r: 100 };   // gauge centre and radius

// Convert an AQI value (0-500) into an (x, y) point on the half circle
function gaugePoint(aqi) {
  const angle = Math.PI * (1 - aqi / 500);          // 180 deg at 0, 0 deg at 500
  return [G.cx + G.r * Math.cos(angle), G.cy - G.r * Math.sin(angle)];
}

function drawGauge() {
  let lower = 0, svg = "";
  CATEGORIES.forEach(([upper, , color]) => {
    const [x1, y1] = gaugePoint(lower + 1.5), [x2, y2] = gaugePoint(upper - 1.5);   // small gap between bands
    svg += `<path d="M ${x1} ${y1} A ${G.r} ${G.r} 0 0 1 ${x2} ${y2}" stroke="${color}" stroke-width="18" fill="none"/>`;
    lower = upper;
  });
  $("gaugeBands").innerHTML = svg;

  // Category scale under the gauge (widths match AQI ranges)
  lower = 0;
  $("scaleBar").innerHTML = CATEGORIES.map(([upper, name, color]) => {
    const html = `<div class="scale-seg" title="${name}: ${lower}-${upper}" style="background:${color};flex:${upper - lower}"></div>`;
    lower = upper;
    return html;
  }).join("");
}

function setNeedle(aqi) {
  $("needle").style.transform = `rotate(${-90 + (180 * aqi) / 500}deg)`;
}

// Smoothly count the big number from the old value to the new one
function animateNumber(to) {
  const from = shownAqi, start = performance.now();
  function step(now) {
    const t = Math.min((now - start) / 600, 1);
    $("aqiValue").textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
  shownAqi = to;
}

// ---------------------------------------------------------------------
// 4. SLIDERS AND PRESETS
// ---------------------------------------------------------------------
// Build a CSS gradient that shows the CPCB colour bands for one pollutant
function trackGradient(p) {
  let stops = [], prev = 0;
  BREAKPOINTS[p.key].forEach(([, cHi], i) => {
    const end = Math.min((cHi / p.max) * 100, 100);
    const color = CATEGORIES[i][2];
    if (prev < 100) stops.push(`${color} ${prev}%`, `${color} ${end}%`);
    prev = end;
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

let whatIfTimer;
function buildSliders() {
  const box = $("sliders");
  POLLUTANTS.forEach(p => {
    box.insertAdjacentHTML("beforeend", `
      <div>
        <div class="flex items-center justify-between mb-2">
          <label for="range-${p.key}" class="text-sm font-semibold text-slate-800">${p.label}
            <span class="text-slate-400 font-normal text-xs ml-1">${p.unit}</span></label>
          <div class="flex items-center gap-2">
            <span id="chip-${p.key}" class="chip"></span>
            <input id="num-${p.key}" class="num" type="number" min="0" max="${p.max}" step="${p.step}" aria-label="${p.label} value" />
          </div>
        </div>
        <input id="range-${p.key}" type="range" min="0" max="${p.max}" step="${p.step}" style="--track:${trackGradient(p)}" />
      </div>`);
    const range = $(`range-${p.key}`), num = $(`num-${p.key}`);

    // Keep slider and number box in sync. Any manual change = "Manual" source.
    // "What-if": predict automatically 300 ms after the user stops moving (not saved to history).
    const onChange = (from, to) => {
      to.value = from.value;
      currentSource = "Manual";
      updateChip(p.key);
      updateTargets();
      clearTimeout(whatIfTimer);
      whatIfTimer = setTimeout(() => predict(false), 300);
    };
    range.addEventListener("input", () => onChange(range, num));
    num.addEventListener("input", () => onChange(num, range));
  });
}

// "Path to cleaner air": compare each value with the top of its Satisfactory band
function updateTargets() {
  let over = 0;
  $("targets").innerHTML = POLLUTANTS.map(p => {
    const value = Number($(`num-${p.key}`).value) || 0;
    const limit = BREAKPOINTS[p.key][1][1];                  // upper concentration of "Satisfactory"
    const ok = value <= limit;
    if (!ok) over++;
    const cut = ok ? "" : `-${Math.round((1 - limit / value) * 100)}%`;
    return `<div class="rounded-xl p-2.5 text-center ${ok ? "bg-white border border-slate-100" : "bg-rose-50 border border-rose-100"}">
      <p class="text-xs font-semibold text-slate-700">${p.label}</p>
      <p class="font-display font-bold ${ok ? "text-emerald-600" : "text-rose-600"}">${ok ? "✓" : cut}</p>
      <p class="text-[10px] text-slate-400">limit ${limit}</p></div>`;
  }).join("");
  $("targetSummary").textContent = over ? `${over} pollutant${over > 1 ? "s" : ""} above limit` : "All within Satisfactory";
}

// Small coloured chip beside each slider = that pollutant's sub-index
function updateChip(key) {
  const s = subIndex(key, Number($(`num-${key}`).value) || 0);
  const [, color] = getCategory(s);
  const chip = $(`chip-${key}`);
  chip.textContent = `SI ${s}`;
  chip.style.background = color;
  chip.style.color = textOn(color);
}

function setValues(values) {
  POLLUTANTS.forEach(p => {
    const v = Math.round(Number(values[p.key]) * 10) / 10;
    $(`range-${p.key}`).value = v;
    $(`num-${p.key}`).value = v;
    updateChip(p.key);
  });
  updateTargets();
}

function getValues() {
  const values = {};
  POLLUTANTS.forEach(p => { values[p.key] = Number($(`num-${p.key}`).value) || 0; });
  return values;
}

// ---------------------------------------------------------------------
// 5. BACKEND CALLS (with offline fallback)
// ---------------------------------------------------------------------
async function checkBackend() {
  try {
    const res = await fetch(`${API_BASE}/`, { signal: AbortSignal.timeout(2500) });
    backendOnline = res.ok;
  } catch (e) {
    backendOnline = false;
  }
  $("offlineBanner").classList.toggle("hidden", backendOnline);
}

// Browser-side CPCB formula, used only when the backend is offline
function offlinePrediction(values) {
  const subs = {};
  POLLUTANTS.forEach(p => { subs[p.key] = subIndex(p.key, values[p.key]); });
  const topKey = Object.keys(subs).reduce((a, b) => (subs[a] >= subs[b] ? a : b));
  const aqi = subs[topKey];
  const [category, color] = getCategory(aqi);
  const [general, school, vulnerable] = ADVISORIES[category];
  return {
    predicted_aqi: aqi, category, color, sub_indices: subs,
    prominent_pollutant: plainLabel(POLLUTANTS.find(p => p.key === topKey).label),
    advisories: { general, school, vulnerable }, offline: true,
  };
}

// save = true for the Predict button, presets and live data; false for slider what-ifs
async function predict(save = true) {
  const values = getValues();
  let result;
  if (backendOnline) {
    try {
      const res = await fetch(`${API_BASE}/predict`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(await res.text());
      result = await res.json();
    } catch (e) {
      console.warn("Backend error, switching to offline mode:", e);
      backendOnline = false;
      $("offlineBanner").classList.remove("hidden");
    }
  }
  if (!result) result = offlinePrediction(values);
  showResult(result);
  if (save) saveHistory(values, result);
}

// ---------------------------------------------------------------------
// 6. SHOW RESULTS
// ---------------------------------------------------------------------
let impactChart;

function showResult(r) {
  const aqi = Math.round(r.predicted_aqi);
  document.documentElement.style.setProperty("--aqi", r.color);   // tints the page background
  animateNumber(aqi);
  setNeedle(aqi);

  const cat = $("aqiCategory");
  cat.textContent = r.category;
  cat.style.background = r.color;
  cat.style.color = textOn(r.color);

  const badge = $("prominentBadge");
  const promColor = getCategory(r.sub_indices[POLLUTANTS.find(p => plainLabel(p.label) === r.prominent_pollutant).key])[1];
  badge.textContent = r.prominent_pollutant;
  badge.style.background = promColor;
  badge.style.color = textOn(promColor);
  $("prominentInfo").textContent = POLLUTANT_INFO[r.prominent_pollutant] || "";

  $("sourceNote").textContent = `${r.offline ? "CPCB formula (offline)" : "Random Forest model"} · ${currentSource}`;

  ["advGeneral", "advSchool", "advVulnerable"].forEach((id, i) => {
    const el = $(id);
    el.textContent = [r.advisories.general, r.advisories.school, r.advisories.vulnerable][i];
    el.classList.remove("fade-in"); void el.offsetWidth; el.classList.add("fade-in");   // restart animation
  });

  const subs = POLLUTANTS.map(p => r.sub_indices[p.key]);
  impactChart.data.datasets[0].data = subs;
  impactChart.data.datasets[0].backgroundColor = subs.map(s => getCategory(s)[1]);
  impactChart.update();
}

function initCharts() {
  Chart.defaults.font.family = "Inter, system-ui, sans-serif";
  Chart.defaults.color = "#64748b";
  impactChart = new Chart($("impactChart"), {
    type: "bar",
    data: { labels: POLLUTANTS.map(p => p.label),
      datasets: [{ data: [0, 0, 0, 0, 0, 0], borderRadius: 6, barThickness: 18 }] },
    options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } },
      scales: { x: { min: 0, max: 500, grid: { color: "#eef2f4" } }, y: { grid: { display: false } } } },
  });
}

// ---------------------------------------------------------------------
// 7. LIVE CPCB DATA
// ---------------------------------------------------------------------
async function fetchLive() {
  const city = $("citySelect").value;
  const status = $("liveStatus");
  if (!backendOnline) await checkBackend();
  if (!backendOnline) { status.textContent = "Backend offline: live data needs the FastAPI server."; return; }

  status.textContent = `Fetching live data for ${city}...`;
  $("liveBtn").disabled = true;
  try {
    const res = await fetch(`${API_BASE}/live-aqi?city=${encodeURIComponent(city)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Request failed");
    lastLiveData = data;

    // Station dropdown: first option = city median of all stations
    const sel = $("stationSelect");
    sel.innerHTML = `<option value="-1">${city}: all ${data.station_count} stations (median)</option>` +
      data.stations.map((s, i) => `<option value="${i}">${s.station}</option>`).join("");
    sel.classList.remove("hidden");
    $("liveDot").classList.add("on");
    applyStation(-1);
  } catch (e) {
    status.textContent = `Live fetch failed: ${e.message}`;
    $("liveDot").classList.remove("on");
  } finally {
    $("liveBtn").disabled = false;
  }
}

function applyStation(index) {
  const d = lastLiveData;
  if (index < 0) {
    setValues(d.city_readings);
    const latest = d.stations.map(s => s.last_update).sort().pop();
    currentSource = `Live: ${d.city}`;
    $("liveStatus").textContent = `${d.station_count} stations · updated ${latest}${d.cached ? " · cached" : ""}`;
  } else {
    const s = d.stations[index];
    setValues(s.readings);
    currentSource = `Live: ${s.station}`;
    const filled = s.imputed_pollutants.length
      ? ` · median-filled: ${s.imputed_pollutants.map(k => POLLUTANTS.find(p => p.key === k).label).join(", ")}` : "";
    $("liveStatus").textContent = `Updated ${s.last_update}${filled}`;
  }
  predict(true);
}

// ---------------------------------------------------------------------
// 8. HISTORICAL ANALYSIS TAB
// ---------------------------------------------------------------------
// Chart.js plugin: shade the background with CPCB category bands
const aqiBands = {
  id: "aqiBands",
  beforeDraw(chart) {
    const { ctx, chartArea: { left, right }, scales: { y } } = chart;
    let lower = 0;
    CATEGORIES.forEach(([upper, , color]) => {
      if (lower < y.max) {
        const top = y.getPixelForValue(Math.min(upper, y.max)), bottom = y.getPixelForValue(lower);
        ctx.fillStyle = color + "26";        // 26 = about 15% opacity
        ctx.fillRect(left, top, right - left, bottom - top);
      }
      lower = upper;
    });
  },
};

function statTile(label, value, sub) {
  return `<div class="card p-5"><p class="label">${label}</p>
    <p class="font-display text-2xl font-bold text-slate-900 mt-1">${value}</p>
    <p class="text-xs text-slate-500 mt-0.5">${sub}</p></div>`;
}

async function loadAnalysis() {
  let a = FALLBACK_ANALYSIS;
  if (backendOnline) {
    try { a = await (await fetch(`${API_BASE}/analysis`)).json(); } catch (e) { /* keep fallback */ }
  }
  const best = a.model_comparison.find(m => m.model === a.best_model);
  const worst = Object.entries(a.seasonal_avg).sort((x, y) => y[1] - x[1])[0];
  const topKey = Object.keys(a.feature_importance).reduce((x, y) => (a.feature_importance[x] > a.feature_importance[y] ? x : y));
  $("modelTag").textContent = `Model: ${a.best_model} · R² ${best.r2} · ${a.data_source}`;

  $("statTiles").innerHTML =
    statTile("Records analysed", (a.total_records || 0).toLocaleString("en-IN"), a.data_source) +
    statTile("Best model", a.best_model, `R² ${best.r2} · MAE ${best.mae}`) +
    statTile("Worst season", worst[0], `Average AQI ${worst[1]} (${getCategory(worst[1])[0]})`) +
    statTile("Biggest driver", POLLUTANTS.find(p => p.key === topKey).label,
      `${(a.feature_importance[topKey] * 100).toFixed(0)}% of model decisions`);

  const maxY = Math.ceil(Math.max(...a.monthly_avg.values) * 1.25 / 50) * 50;
  new Chart($("trendChart"), {
    type: "line",
    data: { labels: a.monthly_avg.labels,
      datasets: [{ label: "Average AQI", data: a.monthly_avg.values, borderColor: "#0b2a2f", borderWidth: 2.5,
        pointBackgroundColor: a.monthly_avg.values.map(v => getCategory(v)[1]), pointBorderColor: "#0b2a2f",
        pointRadius: 5, pointHoverRadius: 7, tension: 0.35 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } },
      scales: { y: { min: 0, max: maxY, grid: { color: "rgba(15,23,42,0.05)" }, title: { display: true, text: "AQI" } },
        x: { grid: { display: false } } } },
    plugins: [aqiBands],
  });

  $("seasonCards").innerHTML = Object.entries(a.seasonal_avg).map(([season, v]) => {
    const [cat, color] = getCategory(v);
    return `<div class="rounded-xl p-3 border border-slate-100 bg-white">
      <div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full" style="background:${color}"></span>
      <span class="text-xs font-semibold text-slate-600">${season}</span></div>
      <p class="font-display text-xl font-bold mt-1">${v}</p><p class="text-[11px] text-slate-500">${cat}</p></div>`;
  }).join("");

  // Importance chart sorted from biggest to smallest
  const sorted = POLLUTANTS.map(p => [p.label, +(a.feature_importance[p.key] * 100).toFixed(1)]).sort((x, y) => y[1] - x[1]);
  new Chart($("importanceChart"), {
    type: "bar",
    data: { labels: sorted.map(s => s[0]),
      datasets: [{ data: sorted.map(s => s[1]), borderRadius: 6, barThickness: 22,
        backgroundColor: sorted.map((_, i) => `rgba(11,42,47,${1 - i * 0.14})`) }] },
    options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false },
      tooltip: { callbacks: { label: c => ` ${c.raw}% importance` } } },
      scales: { x: { beginAtZero: true, grid: { color: "#eef2f4" }, ticks: { callback: v => v + "%" } }, y: { grid: { display: false } } } },
  });

  // Model cards: each metric drawn as a bar so the difference is visible
  const maxErr = Math.max(...a.model_comparison.flatMap(m => [m.mae, m.rmse]));
  const bar = (label, val, pct, color) => `
    <div class="mt-3"><div class="flex justify-between text-xs"><span class="text-slate-500">${label}</span><b class="tabular-nums">${val}</b></div>
    <div class="h-2 rounded-full bg-slate-100 mt-1"><div class="h-2 rounded-full" style="width:${pct}%;background:${color}"></div></div></div>`;
  $("modelCards").innerHTML = a.model_comparison.map(m => {
    const isBest = m.model === a.best_model;
    return `<div class="rounded-2xl p-5 border ${isBest ? "border-teal-600 bg-teal-50/60" : "border-slate-200 bg-white"}">
      <div class="flex items-center justify-between"><p class="font-display font-semibold">${m.model}</p>
      ${isBest ? '<span class="text-[11px] font-bold bg-teal-700 text-white px-2 py-0.5 rounded-full">BEST · USED</span>' : ""}</div>
      ${bar("MAE (lower is better)", m.mae, (m.mae / maxErr) * 100, "#f59e0b")}
      ${bar("RMSE (lower is better)", m.rmse, (m.rmse / maxErr) * 100, "#ef4444")}
      ${bar("R² (higher is better)", m.r2, Math.max(m.r2, 0) * 100, "#0f766e")}</div>`;
  }).join("");
}

// ---------------------------------------------------------------------
// 9. PREDICTION HISTORY (localStorage)
// ---------------------------------------------------------------------
function readHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch (e) { return []; }
}

function saveHistory(values, r) {
  const history = readHistory();
  history.unshift({ time: new Date().toLocaleString("en-IN"), source: currentSource, ...values,
    aqi: Math.round(r.predicted_aqi), category: r.category, color: r.color });
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50))); } catch (e) { /* storage blocked */ }
  renderHistory();
}

function renderHistory() {
  const rows = readHistory();
  $("historyTable").innerHTML = rows.length
    ? rows.map(h => `<tr>
        <td class="whitespace-nowrap text-slate-600">${h.time}</td><td class="text-xs text-slate-500">${h.source}</td>
        ${POLLUTANTS.map(p => `<td class="text-center">${h[p.key]}</td>`).join("")}
        <td class="text-center font-display font-bold">${h.aqi}</td>
        <td><span class="inline-flex items-center gap-1.5 text-xs font-semibold">
          <span class="w-2.5 h-2.5 rounded-full" style="background:${h.color}"></span>${h.category}</span></td></tr>`).join("")
    : `<tr><td colspan="10" class="text-center text-slate-400 py-8">No predictions yet. Press "Predict AQI" to start your log.</td></tr>`;
}

// ---------------------------------------------------------------------
// 10. TABS AND START-UP
// ---------------------------------------------------------------------
function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
    btn.classList.add("active");
    $(btn.dataset.tab).classList.remove("hidden");
  }));
}

document.addEventListener("DOMContentLoaded", async () => {
  drawGauge();
  setNeedle(0);
  buildSliders();
  initCharts();
  setupTabs();
  setValues(PRESETS.moderate);
  renderHistory();

  $("predictBtn").addEventListener("click", () => predict(true));
  $("liveBtn").addEventListener("click", fetchLive);
  $("stationSelect").addEventListener("change", e => applyStation(Number(e.target.value)));
  $("clearHistoryBtn").addEventListener("click", () => { localStorage.removeItem(HISTORY_KEY); renderHistory(); });
  document.querySelectorAll(".preset").forEach(btn => btn.addEventListener("click", () => {
    setValues(PRESETS[btn.dataset.preset]); currentSource = "Manual"; predict(true);
  }));

  await checkBackend();
  predict(false);          // show a first result straight away (not saved)
  loadAnalysis();
});
