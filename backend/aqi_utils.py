"""
aqi_utils.py
------------
Helper functions shared by the backend (main.py) and the training script.

What lives here:
  1. CPCB (Central Pollution Control Board) AQI breakpoints for 6 pollutants
  2. sub_index()            -> converts one pollutant concentration into a 0-500 sub-index
  3. calculate_cpcb_aqi()   -> official CPCB formula: AQI = max of all sub-indices
  4. get_category()         -> AQI number -> category name + hex colour
  5. get_prominent_pollutant() -> which pollutant is "driving" the AQI
  6. HEALTH_ADVISORIES      -> role-specific precautions (Gap 4 of govt portals)

Units expected (same as CPCB):
  PM2.5, PM10, NO2, SO2, O3 in micrograms per cubic metre (ug/m3)
  CO in milligrams per cubic metre (mg/m3)
"""

# ---------------------------------------------------------------------------
# 1. CPCB BREAKPOINT TABLE
# Each row is: (concentration_low, concentration_high, index_low, index_high)
# Source: CPCB National Air Quality Index (2014) breakpoint table.
# ---------------------------------------------------------------------------
BREAKPOINTS = {
    "pm25": [(0, 30, 0, 50), (31, 60, 51, 100), (61, 90, 101, 200),
             (91, 120, 201, 300), (121, 250, 301, 400), (251, 500, 401, 500)],
    "pm10": [(0, 50, 0, 50), (51, 100, 51, 100), (101, 250, 101, 200),
             (251, 350, 201, 300), (351, 430, 301, 400), (431, 600, 401, 500)],
    "no2":  [(0, 40, 0, 50), (41, 80, 51, 100), (81, 180, 101, 200),
             (181, 280, 201, 300), (281, 400, 301, 400), (401, 800, 401, 500)],
    "so2":  [(0, 40, 0, 50), (41, 80, 51, 100), (81, 380, 101, 200),
             (381, 800, 201, 300), (801, 1600, 301, 400), (1601, 2400, 401, 500)],
    "co":   [(0, 1.0, 0, 50), (1.1, 2.0, 51, 100), (2.1, 10, 101, 200),
             (10.1, 17, 201, 300), (17.1, 34, 301, 400), (34.1, 50, 401, 500)],
    "o3":   [(0, 50, 0, 50), (51, 100, 51, 100), (101, 168, 101, 200),
             (169, 208, 201, 300), (209, 748, 301, 400), (749, 1000, 401, 500)],
}

# Friendly display names for each pollutant key
POLLUTANT_LABELS = {
    "pm25": "PM2.5", "pm10": "PM10", "no2": "NO2",
    "so2": "SO2", "co": "CO", "o3": "O3",
}

# Order of features used everywhere (model input order must never change)
FEATURES = ["pm25", "pm10", "no2", "so2", "co", "o3"]


def sub_index(pollutant, value):
    """
    Convert one pollutant concentration into its CPCB sub-index (0 to 500)
    using linear interpolation inside the matching breakpoint band:

        I = (I_hi - I_lo) / (C_hi - C_lo) * (C - C_lo) + I_lo
    """
    if value is None or value < 0:
        return 0.0
    for c_lo, c_hi, i_lo, i_hi in BREAKPOINTS[pollutant]:
        # Gaps between bands (e.g. 30 to 31) are treated as the next band
        if value <= c_hi:
            value_in_band = max(value, c_lo)
            return round((i_hi - i_lo) / (c_hi - c_lo) * (value_in_band - c_lo) + i_lo, 1)
    return 500.0  # anything above the last band is capped at 500


def all_sub_indices(readings):
    """Return {pollutant: sub_index} for all 6 pollutants."""
    return {p: sub_index(p, float(readings.get(p, 0) or 0)) for p in FEATURES}


def calculate_cpcb_aqi(readings):
    """Official CPCB rule: overall AQI = the highest sub-index."""
    return max(all_sub_indices(readings).values())


def get_prominent_pollutant(readings):
    """The pollutant with the highest sub-index is the 'prominent pollutant'."""
    subs = all_sub_indices(readings)
    key = max(subs, key=subs.get)
    return POLLUTANT_LABELS[key], subs


# ---------------------------------------------------------------------------
# 2. CPCB CATEGORIES + COLOURS
# ---------------------------------------------------------------------------
CATEGORIES = [
    (50, "Good", "#00B050"),
    (100, "Satisfactory", "#92D050"),
    (200, "Moderate", "#FFFF00"),
    (300, "Poor", "#FF9900"),
    (400, "Very Poor", "#FF0000"),
    (500, "Severe", "#C00000"),
]


def get_category(aqi):
    """Return (category_name, hex_colour) for an AQI value."""
    for upper, name, colour in CATEGORIES:
        if aqi <= upper:
            return name, colour
    return "Severe", "#C00000"


# ---------------------------------------------------------------------------
# 3. ROLE-SPECIFIC HEALTH ADVISORIES (solves "generic advisory" gap)
# ---------------------------------------------------------------------------
HEALTH_ADVISORIES = {
    "Good": {
        "general": "Air is clean. Enjoy outdoor walks, cycling and sports as usual.",
        "school": "All outdoor activities, PT periods and sports practice can go ahead normally.",
        "vulnerable": "No special precautions needed. Keep regular medicines handy as usual.",
    },
    "Satisfactory": {
        "general": "Air is acceptable. Very sensitive people may feel minor breathing discomfort.",
        "school": "Outdoor activities are fine. Keep water available and watch students with asthma.",
        "vulnerable": "Asthma and heart patients should carry their inhaler or medicines when going out.",
    },
    "Moderate": {
        "general": "Reduce long or heavy outdoor exercise. Prefer morning walks after sunrise, not at dawn.",
        "school": "Shorten long outdoor sessions (over 1 hour). Move intense drills indoors if possible.",
        "vulnerable": "Children, elderly and lung/heart patients should limit time outdoors and avoid busy roads.",
    },
    "Poor": {
        "general": "Avoid outdoor jogging. Wear an N95 mask on busy roads. Keep windows closed at peak traffic hours.",
        "school": "Cancel outdoor sports and assemblies. Hold PT indoors. Inform parents of students with asthma.",
        "vulnerable": "Stay indoors as much as possible. Keep rescue inhaler ready. Use an air purifier if available.",
    },
    "Very Poor": {
        "general": "Avoid all outdoor exercise. Wear N95 mask outdoors. Use public transport to cut emissions.",
        "school": "No outdoor activities at all. Keep classroom windows shut. Consider staggered or online classes.",
        "vulnerable": "Do not go outside unless essential. Watch for breathlessness or chest pain and consult a doctor.",
    },
    "Severe": {
        "general": "Health emergency level. Stay indoors, avoid all physical exertion outdoors, wear N95 if you must step out.",
        "school": "Follow GRAP orders; suspend physical classes if directed. No outdoor movement of students.",
        "vulnerable": "Stay indoors in a clean-air room. Seek medical help immediately for breathing difficulty or chest pain.",
    },
}


def get_advisories(category):
    """Return the 3 role-specific advisories for a category."""
    return HEALTH_ADVISORIES.get(category, HEALTH_ADVISORIES["Moderate"])
