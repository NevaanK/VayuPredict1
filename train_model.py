"""
train_model.py  (VayuPredict - Offline ML Training & Analysis)
--------------------------------------------------------------
Run once:   python train_model.py

Steps:
  1. Load the CPCB India Air Quality CSV (Kaggle "city_day.csv")
  2. Keep 6 pollutant features + AQI target
  3. Fill missing pollutant values with the MEDIAN (Gap 3: missing sensor data)
  4. 80/20 train-test split
  5. Train LinearRegression and RandomForestRegressor, compare MAE / RMSE / R2
  6. Save the best model as backend/aqi_model.pkl (joblib)
  7. Export backend/analysis_summary.json for the dashboard charts

If data/city_day.csv is not found, a clearly-labelled SYNTHETIC demo dataset
is generated (using the official CPCB AQI formula) so the project still runs.
Replace it with the real Kaggle file before final submission.
"""

import json
import os
import sys

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

# Allow importing aqi_utils.py from the backend folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(BASE_DIR, "backend"))
from aqi_utils import FEATURES, calculate_cpcb_aqi  # noqa: E402

DATA_PATH = os.path.join(BASE_DIR, "data", "city_day.csv")
MODEL_PATH = os.path.join(BASE_DIR, "backend", "aqi_model.pkl")
SUMMARY_PATH = os.path.join(BASE_DIR, "backend", "analysis_summary.json")

# Kaggle column names -> our short names
COLUMN_MAP = {"PM2.5": "pm25", "PM10": "pm10", "NO2": "no2",
              "SO2": "so2", "CO": "co", "O3": "o3", "AQI": "aqi"}

# Indian seasons (as used by IMD / CPCB reports)
SEASON_OF_MONTH = {12: "Winter", 1: "Winter", 2: "Winter",
                   3: "Summer", 4: "Summer", 5: "Summer",
                   6: "Monsoon", 7: "Monsoon", 8: "Monsoon", 9: "Monsoon",
                   10: "Post-Monsoon", 11: "Post-Monsoon"}


# ---------------------------------------------------------------------------
# STEP 1: LOAD DATA
# ---------------------------------------------------------------------------
def make_synthetic_data(seed=42):
    """
    Build a realistic-looking demo dataset ONLY for when the Kaggle CSV is missing.
    Pollution is higher in winter and lower in monsoon, like real Indian cities.
    AQI is computed with the official CPCB formula plus a little noise.
    """
    rng = np.random.default_rng(seed)
    dates = pd.date_range("2015-01-01", "2020-07-01", freq="D")
    cities = {"Delhi": 2.0, "Mumbai": 0.9, "Bengaluru": 0.7, "Kolkata": 1.4,
              "Chennai": 0.75, "Pune": 0.9, "Hyderabad": 0.9}
    rows = []
    for city, level in cities.items():
        for d in dates:
            # Seasonal multiplier: peaks in Nov-Jan, lowest in Jul-Aug
            season = 1 + 0.8 * np.cos((d.dayofyear - 15) / 365 * 2 * np.pi)
            f = level * season * rng.lognormal(0, 0.25)
            r = {"City": city, "Date": d,
                 "pm25": 35 * f, "pm10": 70 * f, "no2": 25 * f * rng.uniform(0.7, 1.3),
                 "so2": 10 * f ** 0.5 * rng.uniform(0.6, 1.4), "co": 0.8 * f * rng.uniform(0.7, 1.3),
                 "o3": 35 * rng.uniform(0.5, 1.5) * (1.3 if d.month in (4, 5) else 1)}
            r["aqi"] = calculate_cpcb_aqi(r) * rng.uniform(0.93, 1.07)
            rows.append(r)
    df = pd.DataFrame(rows)
    # Knock out ~10% of readings to mimic offline sensors
    for col in FEATURES:
        df.loc[rng.random(len(df)) < 0.10, col] = np.nan
    return df


def load_data():
    if os.path.exists(DATA_PATH):
        print(f"[1] Loading real CPCB data from {DATA_PATH}")
        df = pd.read_csv(DATA_PATH)
        df = df.rename(columns=COLUMN_MAP)
        df["Date"] = pd.to_datetime(df["Date"])
        return df[["City", "Date"] + FEATURES + ["aqi"]], "CPCB India (Kaggle city_day.csv)"
    print("[1] data/city_day.csv NOT found -> using SYNTHETIC demo data.")
    print("    Download the Kaggle dataset and re-run before submission!")
    return make_synthetic_data(), "SYNTHETIC demo data (replace with Kaggle city_day.csv)"


# ---------------------------------------------------------------------------
# MAIN PIPELINE
# ---------------------------------------------------------------------------
def main():
    df, data_source = load_data()
    print(f"    Rows loaded: {len(df)}")

    # STEP 2: Rows without an AQI label cannot be used for training
    df = df.dropna(subset=["aqi"]).copy()

    # STEP 3: Median imputation for missing pollutant readings
    missing_before = df[FEATURES].isna().sum().to_dict()
    medians = df[FEATURES].median().round(2).to_dict()
    df[FEATURES] = df[FEATURES].fillna(medians)
    print(f"[2] Filled missing values with medians: {medians}")

    X, y = df[FEATURES], df["aqi"]

    # STEP 4: 80/20 split (random_state fixes the shuffle so results repeat)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    print(f"[3] Train rows: {len(X_train)}, Test rows: {len(X_test)}")

    # STEP 5: Train and compare two models
    models = {
        "Linear Regression": LinearRegression(),
        "Random Forest": RandomForestRegressor(n_estimators=100, max_depth=15,
                                               min_samples_leaf=3,  # keeps model file small
                                               random_state=42, n_jobs=-1),
    }
    comparison = []
    for name, model in models.items():
        model.fit(X_train, y_train)
        pred = model.predict(X_test)
        metrics = {
            "model": name,
            "mae": round(mean_absolute_error(y_test, pred), 2),
            "rmse": round(float(np.sqrt(mean_squared_error(y_test, pred))), 2),
            "r2": round(r2_score(y_test, pred), 4),
        }
        comparison.append(metrics)
        print(f"[4] {name:18s} MAE={metrics['mae']:7.2f}  RMSE={metrics['rmse']:7.2f}  R2={metrics['r2']:.4f}")

    # STEP 6: Best model = highest R2
    best = max(comparison, key=lambda m: m["r2"])
    best_model = models[best["model"]]
    joblib.dump(best_model, MODEL_PATH, compress=3)   # compress -> smaller file for GitHub
    print(f"[5] Best model: {best['model']} -> saved to {MODEL_PATH}")

    # STEP 7: Build the analysis summary for the dashboard
    df["month"] = df["Date"].dt.month
    df["season"] = df["month"].map(SEASON_OF_MONTH)
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    monthly = df.groupby("month")["aqi"].mean().round(1)
    seasonal = df.groupby("season")["aqi"].mean().round(1)
    yearly = df.groupby(df["Date"].dt.year)["aqi"].mean().round(1)
    city_avg = df.groupby("City")["aqi"].mean().round(1).sort_values(ascending=False)

    # Feature importance comes from the Random Forest (always, for explanation)
    rf = models["Random Forest"]
    importance = {f: round(float(v), 4) for f, v in zip(FEATURES, rf.feature_importances_)}
    correlation = {f: round(float(df[f].corr(df["aqi"])), 4) for f in FEATURES}

    sample = df.sort_values("Date").groupby("City").tail(3)
    sample_records = [
        {"city": r.City, "date": r.Date.strftime("%Y-%m-%d"),
         **{f: round(float(getattr(r, f)), 2) for f in FEATURES}, "aqi": round(float(r.aqi), 1)}
        for r in sample.itertuples()
    ]

    summary = {
        "project": "VayuPredict",
        "data_source": data_source,
        "total_records": int(len(df)),
        "missing_values_imputed": {k: int(v) for k, v in missing_before.items()},
        "feature_medians": medians,
        "monthly_avg": {"labels": month_names, "values": [float(monthly.get(m, 0)) for m in range(1, 13)]},
        "seasonal_avg": {s: float(seasonal.get(s, 0)) for s in ["Winter", "Summer", "Monsoon", "Post-Monsoon"]},
        "yearly_avg": {str(k): float(v) for k, v in yearly.items()},
        "city_avg": {k: float(v) for k, v in city_avg.items()},
        "feature_importance": importance,
        "correlation_with_aqi": correlation,
        "model_comparison": comparison,
        "best_model": best["model"],
        "sample_records": sample_records,
    }
    with open(SUMMARY_PATH, "w") as f:
        json.dump(summary, f, indent=2)
    print(f"[6] Analysis summary saved to {SUMMARY_PATH}")


if __name__ == "__main__":
    main()
