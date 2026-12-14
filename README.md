# VayuPredict

**AI-powered Air Quality prediction and role-specific health advisory for Indian cities.**
CBSE AI Capstone Project (Subject Code 843) | SDG 3, SDG 11, SDG 13

## Project structure

```
VayuPredict/
├── train_model.py              # ML training + analysis export (run once)
├── requirements.txt            # Python libraries
├── .env.example                # copy to .env and add your API key
├── data/
│   └── city_day.csv            # put the Kaggle CPCB file here
├── backend/
│   ├── main.py                 # FastAPI server (/predict, /live-aqi, /analysis)
│   ├── aqi_utils.py            # CPCB breakpoints, categories, advisories
│   ├── aqi_model.pkl           # created by train_model.py
│   └── analysis_summary.json   # created by train_model.py
├── frontend/
│   ├── index.html              # dashboard (Tailwind + Chart.js from CDN)
│   └── script.js               # all frontend logic
└── docs/
    ├── CBSE_Project_Logbook.md
    └── Cookbook_9_Point_Summary.md
```

## Setup (Windows / Mac / Linux)

**1. Install Python libraries**
```bash
pip install -r requirements.txt
```

**2. Get the real CPCB dataset (important before submission)**
Download `city_day.csv` from the Kaggle dataset "Air Quality Data in India (2015 - 2020)" and place it in the `data/` folder.
The included model was trained on **synthetic demo data** so the app works out of the box. Re-train on the real data:
```bash
python train_model.py
```
This prints MAE, RMSE and R² for both models. Copy these numbers into the logbook (Stage 8).

**3. Add your free data.gov.in API key**
Register at https://data.gov.in, copy your API key, then:
```bash
cp .env.example .env        # Windows: copy .env.example .env
```
Open `.env` and paste the key after `DATA_GOV_API_KEY=`.

**4. Start the backend**
```bash
cd backend
uvicorn main:app --reload
```
Visit http://127.0.0.1:8000/docs to test the API.

**5. Open the frontend**
Double-click `frontend/index.html`, or for best results run `python -m http.server 5500` inside `frontend/` and open http://localhost:5500.
If the backend is not running, the page shows an **offline demo** banner and still works using the CPCB formula.

## API endpoints

| Method | Endpoint | What it does |
|---|---|---|
| POST | `/predict` | Body `{pm25, pm10, no2, so2, co, o3}` returns predicted AQI, category, colour, prominent pollutant, sub-indices, advisories |
| GET | `/live-aqi?city=Delhi` | Live hourly CPCB readings per station, median-filled gaps, predictions (cached 15 min) |
| GET | `/analysis` | Historical analysis JSON for charts |

## Viva quick answers
* **Why regression?** AQI is a number from 0 to 500, not a category.
* **Why Random Forest beat Linear Regression?** The CPCB AQI uses breakpoint bands and a "maximum sub-index" rule, which is non-linear. Trees split data into ranges, matching this.
* **Why median, not mean, for missing values?** Pollution data has extreme spikes (Diwali, stubble burning); the median is not pulled by outliers.
* **How is the prominent pollutant found?** Each pollutant's CPCB sub-index is calculated; the highest one is the prominent pollutant.
* **Why is the API key in the backend?** Anything in frontend JavaScript is visible to every visitor. The `.env` file stays on the server and is excluded from GitHub by `.gitignore`.
* **Why a 15-minute cache?** CPCB data updates hourly, so repeated calls within minutes waste the API quota and slow the app.

## Data credits
CPCB via data.gov.in (Government Open Data License - India). Historical dataset: Kaggle "Air Quality Data in India", compiled from CPCB.
