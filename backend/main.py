"""
main.py  (VayuPredict - FastAPI Backend)
----------------------------------------
Start the server (from inside the backend folder):
    uvicorn main:app --reload

Endpoints:
    POST /predict          -> AQI prediction from 6 pollutant values
    GET  /live-aqi?city=X  -> live hourly CPCB station data (data.gov.in) + prediction
    GET  /analysis         -> historical analysis JSON for the dashboard charts
    GET  /                 -> health check
"""

import json
import os
import statistics
import time
from typing import Optional

import joblib
import pandas as pd
import requests
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from aqi_utils import (FEATURES, get_advisories, get_category,
                       get_prominent_pollutant)

# ---------------------------------------------------------------------------
# STARTUP: load secret key, model and analysis file
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(BASE_DIR, "..", ".env"))          # reads the .env file
API_KEY = os.getenv("DATA_GOV_API_KEY")                      # never sent to the browser

MODEL = joblib.load(os.path.join(BASE_DIR, "aqi_model.pkl"))
with open(os.path.join(BASE_DIR, "analysis_summary.json")) as f:
    ANALYSIS = json.load(f)
TRAINING_MEDIANS = ANALYSIS["feature_medians"]   # last-resort fallback for missing sensors

CPCB_URL = "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
# The live feed uses these pollutant names; we map them to our feature names
LIVE_POLLUTANT_MAP = {"PM2.5": "pm25", "PM10": "pm10", "NO2": "no2",
                      "SO2": "so2", "CO": "co", "OZONE": "o3"}
CACHE_SECONDS = 15 * 60
live_cache = {}   # {city: (time_saved, response_dict)}

app = FastAPI(title="VayuPredict API", version="1.0")

# CORS lets the frontend (opened from a file or another port) call this API
app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])


# ---------------------------------------------------------------------------
# INPUT FORMAT for /predict (Pydantic validates the numbers for us)
# ---------------------------------------------------------------------------
class PollutantInput(BaseModel):
    pm25: float = Field(..., ge=0, description="PM2.5 in ug/m3")
    pm10: float = Field(..., ge=0, description="PM10 in ug/m3")
    no2: float = Field(..., ge=0, description="NO2 in ug/m3")
    so2: float = Field(..., ge=0, description="SO2 in ug/m3")
    co: float = Field(..., ge=0, description="CO in mg/m3")
    o3: float = Field(..., ge=0, description="O3 in ug/m3")


def build_prediction(readings):
    """Shared logic: run the ML model and attach category, colour, pollutant, advisories."""
    row = pd.DataFrame([[readings[f] for f in FEATURES]], columns=FEATURES)
    predicted = float(MODEL.predict(row)[0])
    predicted = round(min(max(predicted, 0), 500), 1)        # keep inside 0-500
    category, colour = get_category(predicted)
    prominent, sub_indices = get_prominent_pollutant(readings)
    return {
        "predicted_aqi": predicted,
        "category": category,
        "color": colour,
        "prominent_pollutant": prominent,
        "sub_indices": sub_indices,          # used for the Pollutant Impact chart
        "advisories": get_advisories(category),
    }


# ---------------------------------------------------------------------------
# ENDPOINTS
# ---------------------------------------------------------------------------
@app.get("/")
def health():
    return {"status": "ok", "project": "VayuPredict", "model": ANALYSIS["best_model"],
            "live_api_configured": bool(API_KEY)}


@app.post("/predict")
def predict(data: PollutantInput):
    return build_prediction(data.model_dump())


@app.get("/analysis")
def analysis():
    return ANALYSIS


def to_number(value):
    """Live API sends text like '85' or 'NA'. Return a float or None."""
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


@app.get("/live-aqi")
def live_aqi(city: str = Query(..., examples=["Delhi"])):
    if not API_KEY:
        raise HTTPException(503, "DATA_GOV_API_KEY missing. Add it to the .env file.")

    # 1. Serve from cache if fetched in the last 15 minutes
    cached = live_cache.get(city.lower())
    if cached and time.time() - cached[0] < CACHE_SECONDS:
        return {**cached[1], "cached": True}

    # 2. Call the government API
    params = {"api-key": API_KEY, "format": "json", "limit": 1000, "filters[city]": city}
    try:
        resp = requests.get(CPCB_URL, params=params, timeout=20)
        resp.raise_for_status()
        records = resp.json().get("records", [])
    except requests.RequestException as e:
        raise HTTPException(502, f"Could not reach data.gov.in: {e}")
    if not records:
        raise HTTPException(404, f"No live stations found for '{city}'.")

    # 3. Group the rows by station: {station: {"last_update": ..., "pm25": 85, ...}}
    stations = {}
    for rec in records:
        feature = LIVE_POLLUTANT_MAP.get(rec.get("pollutant_id"))
        if not feature:
            continue                      # skip NH3 and anything we don't model
        st = stations.setdefault(rec["station"], {"last_update": rec.get("last_update")})
        st[feature] = to_number(rec.get("pollutant_avg"))

    # 4. City-wide median of each pollutant (from stations that DO report it)
    city_medians = {}
    for f in FEATURES:
        values = [s[f] for s in stations.values() if s.get(f) is not None]
        city_medians[f] = statistics.median(values) if values else TRAINING_MEDIANS[f]

    # 5. Fill gaps for each station and predict
    results = []
    for name, st in stations.items():
        imputed = [f for f in FEATURES if st.get(f) is None]
        readings = {f: (st[f] if st.get(f) is not None else city_medians[f]) for f in FEATURES}
        results.append({"station": name, "last_update": st["last_update"],
                        "readings": readings, "imputed_pollutants": imputed,
                        **build_prediction(readings)})

    # 6. City summary uses the city-wide medians
    response = {"city": city, "station_count": len(results),
                "city_readings": city_medians,
                "city_prediction": build_prediction(city_medians),
                "stations": sorted(results, key=lambda r: r["predicted_aqi"], reverse=True),
                "cached": False}
    live_cache[city.lower()] = (time.time(), response)
    return response
