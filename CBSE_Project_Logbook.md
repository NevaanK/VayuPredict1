# VayuPredict: AI Project Logbook

**CBSE Artificial Intelligence (Subject Code 843), Classes XI and XII**
**Capstone Project prepared as per the CBSE AI Projects Cookbook**

| Field | Details |
|---|---|
| Project Title | VayuPredict: AI-powered Air Quality Prediction and Health Advisory for Indian Cities |
| School | [School name and branch] |
| Class / Section | [Class and section] |
| Team Members | [Name 1], [Name 2], [Name 3], [Name 4] |
| Teacher / Mentor | [Teacher name] |
| SDGs Addressed | SDG 3 (Good Health and Well-being), SDG 11 (Sustainable Cities and Communities), SDG 13 (Climate Action) |
| GitHub Link | [https://github.com/your-username/VayuPredict] |
| Video Pitch Link | [YouTube / Vimeo link, plus password if private] |

> **How to use this logbook:** Every line in square brackets `[ ]` must be replaced with your team's real details. Sections marked **(Sample)** show the expected format; replace them with what actually happened during your interviews, votes and tests. CBSE evaluates your own process, so keep it honest.

---

## Stage 1: Prepare for the Project

### 1.1 Background reading on AI
Before starting, our team revised these topics from the Class XI and XII syllabus:

| Topic | What we learnt | Where we used it in VayuPredict |
|---|---|---|
| AI Project Cycle | Problem scoping, data acquisition, exploration, modelling, evaluation | The 12 stages of this logbook follow the same cycle |
| Regression | Predicting a continuous number from input features | AQI (0 to 500) is a continuous number, so we used regression, not classification |
| Linear Regression | Fits a straight-line relationship | Used as our baseline model |
| Random Forest | Many decision trees vote; handles non-linear patterns | Final model, because the CPCB AQI formula is non-linear (it uses breakpoints and a "max" rule) |
| Evaluation metrics | MAE, RMSE, R² | Used to compare the two models |
| AI Ethics and Bias | Data must be fair, representative and legally usable | Stage 7 data checks |
| Data Storytelling | Charts make data easier to understand | Historical Data & Analysis tab |

### 1.2 Understanding the Air Quality Index (AQI)
The CPCB National AQI converts 6 to 8 pollutant readings into one number from 0 to 500. For each pollutant, a **sub-index** is calculated using official breakpoints. The **overall AQI is the highest sub-index**, and the pollutant with that highest sub-index is called the **Prominent Pollutant**.

| AQI Range | Category | Colour |
|---|---|---|
| 0 to 50 | Good | Dark green |
| 51 to 100 | Satisfactory | Light green |
| 101 to 200 | Moderate | Yellow |
| 201 to 300 | Poor | Orange |
| 301 to 400 | Very Poor | Red |
| 401 to 500 | Severe | Maroon |

### 1.3 Tools we prepared
Python 3, VS Code, Jupyter (for exploring data), scikit-learn, pandas, FastAPI, HTML/Tailwind CSS/JavaScript, Chart.js, GitHub, and a free API key from data.gov.in. All tools are free and open source.

---

## Stage 2: Form a Team

### 2.1 Getting to know each other

| Member | Loves doing | Good at | Wants to get better at | Thinks about AI |
|---|---|---|---|---|
| [Name 1] | [e.g. organising events] | [e.g. planning] | [e.g. Python] | [one line] |
| [Name 2] | [ ] | [ ] | [ ] | [ ] |
| [Name 3] | [ ] | [ ] | [ ] | [ ] |
| [Name 4] | [ ] | [ ] | [ ] | [ ] |

### 2.2 Team roles (as defined in the CBSE AI Projects Cookbook)
Our team has [4] members, so each person holds more than one role, as the Cookbook allows for smaller teams.

| Role | Role description (Cookbook) | Team Member |
|---|---|---|
| Project leader | Schedules and allocates tasks, makes sure tasks finish on time, is the contact point with the teacher, users and stakeholders, and resolves team issues | [Name 1] |
| Data expert | Decides what data is needed, collects and formats it, checks it is ethically sourced and free of unfair bias, helps train the model | [Name 2] |
| Information researcher | Collects the team's questions, finds sources, writes a short report and passes it to the project reporter | [Name 3] |
| Designer | Maps the user experience flow and plans the prototype interface with the team and users | [Name 4] |
| Prototype builder / coder | Trains the model with the data expert and builds the prototype | [Name 2] and [Name 4] |
| Tester | Tests with users, collects feedback, gets user sign-off, prioritises fixes and future improvements | [Name 3] |
| Marketing / Communications leader | Compiles this logbook, writes the video pitch content, chooses spokespeople | [Name 1] |
| Video producer | Films the team at work and edits the final video | [Name 3] |

### 2.3 Project Plan

| Phase (Cookbook stage) | Start date | End date | Tasks | Assigned to |
|---|---|---|---|---|
| 1. Background reading on AI | [dd/mm] | [dd/mm] | Revise regression, AQI system, AI ethics | All |
| 2. Form a team | [ ] | [ ] | Roles, project plan, communications plan | [Name 1] |
| 3. Define the problem | [ ] | [ ] | Study govt AQI websites, list gaps, write problem statement | [Name 3] |
| 4. Understand users | [ ] | [ ] | Interviews, empathy map, refined problem statement | [Name 3], [Name 4] |
| 5. Brainstorm | [ ] | [ ] | Idea list, voting, 2x2 priority grid | All |
| 6. Design | [ ] | [ ] | User flow, storyboard, screen sketches | [Name 4] |
| 7. Collect and prepare data | [ ] | [ ] | Download CPCB dataset, get API key, clean data, median imputation | [Name 2] |
| 8. Train the model | [ ] | [ ] | Train Linear Regression and Random Forest, compare metrics | [Name 2] |
| 9. Build the prototype | [ ] | [ ] | FastAPI backend, dashboard frontend, live API | [Name 2], [Name 4] |
| 10. Test | [ ] | [ ] | Test with 5+ users, observation log | [Name 3] |
| 11. Refine | [ ] | [ ] | Fix issues found in testing | [Name 2], [Name 4] |
| 12. Prepare submissions | [ ] | [ ] | Logbook, 9-point summary, GitHub, 3-minute video | [Name 1], [Name 3] |

### 2.4 Communications Plan

| Question | Our answer |
|---|---|
| Will meetings be in person, online or both? | Both: in person during AI period / lab time, online on weekends |
| How often will we meet? | Twice a week (e.g. [Tuesday] in school, [Saturday] online for 30 minutes) |
| Who sets up and maintains shared documents? | [Name 1] (Project leader) |
| Which tools will we use? | WhatsApp group for quick updates, Google Meet for online meetings, Google Drive for documents, GitHub for code |

### 2.5 Meeting Minutes

**Meeting 1 (Sample format)**

| Field | Details |
|---|---|
| Date | [dd/mm/yyyy] |
| Attendees | [Names] |
| Invited but absent | [Names or "None"] |
| Purpose | Choose a problem area and assign roles |
| Items discussed | 1. Delhi's winter smog and school closures. 2. Gaps in government AQI websites. 3. Roles for each member. |
| Decisions | Project on AQI prediction; roles as in 2.2 |
| Follow-up actions | [Name 3]: compare 3 govt AQI websites by [date]. [Name 2]: register on data.gov.in for API key. |

[Add one table per meeting. Aim for at least 6 meetings across the project.]

---

## Stage 3: Define the Problem

### 3.1 Problem area and SDG link
Air pollution is one of the largest health risks in Indian cities. Every winter, many cities reach "Very Poor" and "Severe" AQI levels, schools are closed under GRAP orders, and hospitals see more breathing complaints. This links to:

* **SDG 3 (Good Health and Well-being):** Target 3.9 aims to substantially reduce illness and deaths from air pollution.
* **SDG 11 (Sustainable Cities and Communities):** Target 11.6 focuses on reducing the adverse environmental impact of cities, with special attention to air quality.
* **SDG 13 (Climate Action):** Many sources of air pollution (burning fuels, crop residue) also drive climate change; awareness supports climate action.

### 3.2 What we found on existing government AQI websites
Our information researcher studied the public CPCB / SAMEER-style AQI dashboards and listed six gaps:

| # | Gap in current govt AQI portals | Why it matters to a user | How VayuPredict solves it |
|---|---|---|---|
| 1 | **Reactive, not predictive:** they show what has already happened | A parent or school cannot plan ahead or test "what if PM2.5 rises?" | Random Forest model predicts AQI; "what-if" sliders let users change any pollutant and see the effect instantly |
| 2 | **Single-number compression:** one AQI number hides what is causing it | Users cannot tell if dust (PM10) or smoke (PM2.5) is the problem | Prominent Pollutant badge and Pollutant Impact bar chart of all 6 sub-indices |
| 3 | **Missing / offline sensor data:** stations often show "Insufficient Data" | Users in that area get no information at all | Median imputation fills missing sensors from other stations in the same city |
| 4 | **Generic health advisories:** one message for everyone | A school principal and an asthma patient need different actions | Separate advisories for General Population, School Outdoor Activities and Vulnerable Groups |
| 5 | **Hard-to-read historical data:** raw tables and downloads | Students and citizens cannot see seasonal patterns | Historical Data & Analysis tab with Chart.js graphs and a saved prediction log |
| 6 | **24-hour averaging lag:** the headline AQI is a rolling 24-hour average | Sudden spikes show up late | Live hourly station readings from the CPCB API on data.gov.in feed an immediate prediction |

### 3.3 Problem Statement (Cookbook template)

> **How can we help** students, parents, school administrators and people with breathing or heart conditions in Indian cities **find a way to** understand today's air quality, see which pollutant is causing it, and know what precautions to take for their specific situation **so that they can** reduce harmful outdoor exposure on Poor-to-Severe AQI days, measured by users correctly choosing the right precaution for their role in at least 8 out of 10 test scenarios.

---

## Stage 4: Understand Your Users

### 4.1 Users and stakeholders

| Group | Example | What they need |
|---|---|---|
| Primary users | School students, parents | Simple answer: is it safe to play outside today? |
| Primary users | School PT teachers / principals | Clear decision on outdoor assemblies, sports periods |
| Primary users | Asthma / heart patients, elderly | Early, specific precautions |
| Stakeholders | Doctors / pediatricians | Accurate, non-alarming health messages |
| Stakeholders | CPCB / data.gov.in | Source of data (we must follow their licence) |

### 4.2 Interview questions
1. How do you currently check air quality? How often?
2. When you see an AQI number, what do you understand from it?
3. Have you ever changed a plan (walk, sports, travel) because of pollution? What made you decide?
4. What confuses you on the current AQI websites or apps?
5. What information would help you decide what to do on a polluted day?
6. (For teachers) How does your school decide whether outdoor activities happen?
7. (For patients / doctors) What precautions are most important on bad-air days?

### 4.3 Interview log (Sample: replace with your real interviews)

| # | Interviewee (role, age group) | Date | Key quotes / observations |
|---|---|---|---|
| 1 | [Parent of a primary-school child] | [ ] | "[I see 300 and know it's bad, but I don't know whether to send my child for football practice.]" |
| 2 | [School PT teacher] | [ ] | "[We wait for a circular. If we knew a day earlier, we could plan indoor activities.]" |
| 3 | [Senior citizen with asthma] | [ ] | "[The website says 'insufficient data' for my area half the time.]" |
| 4 | [Class XI student] | [ ] | "[I don't know what PM2.5 actually means.]" |
| 5 | [Pediatrician / doctor] | [ ] | "[Children and asthma patients need different advice from healthy adults.]" |

Aim for at least 5 interviews with different user types.

### 4.4 Empathy Map (persona in the centre: "Meera, 42, parent and school teacher in Delhi")

| **SAYS** | **THINKS** |
|---|---|
| "The AQI is 380, is that bad or very bad?" | "Is it my fault if my child gets sick after playing outside?" |
| "Why does my area show no data?" | "These numbers are just for scientists." |
| "Just tell me what I should do." | "By the time the school decides, the damage is done." |
| **DOES** | **FEELS** |
| Checks AQI only after hearing news of smog | Anxious about children's health in winter |
| Keeps children indoors based on guesswork | Confused by technical terms like PM2.5, O3 |
| Relies on WhatsApp forwards for school closure news | Helpless because she cannot plan ahead |

[Build your own empathy map from your actual interview notes. You may use a different persona.]

### 4.5 Refined Problem Statement (Cookbook template)

> **Parents, school staff and people with breathing or heart conditions in Indian cities** are having problems with **deciding what outdoor precautions to take on polluted days** today because of **AQI websites that only show a single delayed number, often have missing station data, do not explain which pollutant is the cause, and give the same generic advice to everyone.**

---

## Stage 5: Brainstorm the Solution

### 5.1 Ideas generated

| # | Idea | Suggested by |
|---|---|---|
| 1 | ML model that predicts AQI from pollutant readings | [Name] |
| 2 | "What-if" sliders to test how each pollutant changes the AQI | [Name] |
| 3 | Live data from the CPCB government API | [Name] |
| 4 | Role-specific health advice (general, school, vulnerable) | [Name] |
| 5 | Show the prominent pollutant and a pollutant impact chart | [Name] |
| 6 | Fill missing sensor values automatically | [Name] |
| 7 | Historical trends and seasonal charts | [Name] |
| 8 | SMS / WhatsApp alerts to parents | [Name] |
| 9 | Mobile app with GPS for nearest station | [Name] |
| 10 | Low-cost IoT sensor for the school building | [Name] |
| 11 | Image-based smog detection from sky photos | [Name] |

### 5.2 Voting (each member had 3 votes) (Sample)

| Idea | Votes |
|---|---|
| 1. ML prediction | 4 |
| 4. Role-specific advice | 4 |
| 3. Live CPCB data | 3 |
| 5. Prominent pollutant + chart | 3 |
| 2. What-if sliders | 2 |
| 6. Fill missing sensors | 2 |
| 7. Historical charts | 1 |
| 8, 9, 10, 11 | 1 or 0 each |

### 5.3 2x2 Priority Grid (Impact vs Effort)

|  | **Low effort** | **High effort** |
|---|---|---|
| **High impact** | **DO NOW:** ML prediction, role-specific advice, prominent pollutant + impact chart, what-if sliders, median imputation | **PLAN NEXT:** live CPCB API integration, historical analysis tab |
| **Low impact** | **NICE TO HAVE:** demo presets, prediction history log | **FUTURE SCOPE:** SMS/WhatsApp alerts, GPS mobile app, IoT sensors, sky-image smog detection |

**Decision:** Build all "Do Now" and "Plan Next" items in the prototype. Keep "Future Scope" items for later.

---

## Stage 6: Design Your Solution

### 6.1 User flow

```
User opens VayuPredict dashboard
        |
        v
Chooses city  --->  clicks "Fetch Live Govt Data (CPCB)"
        |                     |
        |                     v
        |        Backend calls data.gov.in API, groups readings by station,
        |        fills missing sensors with the city median
        |                     |
        v                     v
Sliders show 6 pollutant values (live or manual / preset)
        |
        v
Clicks "Predict AQI" (or moves a slider: what-if)
        |
        v
Random Forest model predicts AQI
        |
        v
Sees: colour-coded AQI card + gauge, Prominent Pollutant badge,
      Pollutant Impact chart, 3 role-specific advisories
        |
        v
Opens "Historical Data & Analysis" tab: trend chart, seasonal cards,
feature importance chart, model comparison, own prediction history
```

### 6.2 Storyboard (6 frames)

| Frame | Scene |
|---|---|
| 1 | 7:00 am, November. Meera sees thick smog from her window and wonders if her son should go for morning football practice. |
| 2 | She opens VayuPredict, selects "Delhi" and taps "Fetch Live Govt Data". |
| 3 | The card turns red: AQI 380, "Very Poor". Prominent Pollutant: PM2.5. |
| 4 | The School Outdoor Activities advisory says no outdoor activities; the Vulnerable Groups box warns about breathlessness. |
| 5 | She moves the PM2.5 slider down to see what level would make it "Moderate", and understands that smoke particles are the main cause. |
| 6 | She keeps her son home from practice and shares the advisory with the class WhatsApp group. |

[Draw these frames by hand or in Canva and insert the images here.]

### 6.3 Screen layout sketch
* **Header:** VayuPredict title, SDG 3 / 11 / 13 badges, live-data bar with city selector.
* **Tab 1 (AQI Predictor):** left = 6 sliders + presets + Predict button; right = AQI card with gauge, prominent pollutant badge, pollutant impact chart, health advisory box.
* **Tab 2 (Historical Data & Analysis):** trend line chart, seasonal cards, feature importance bar chart, model comparison table, prediction history table.

---

## Stage 7: Identify and Collect Data

### 7.1 Data sources

| Dataset | Source | Type | Use in project |
|---|---|---|---|
| Air Quality Data in India (city_day.csv) | Kaggle, compiled from CPCB public data (2015 to 2020, 26 cities) | Historical, daily | Training and testing the ML model; historical charts |
| Real-time Air Quality Index from various locations | data.gov.in (Open Government Data Platform), resource ID 3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69, hourly | Live API (JSON) | Live station readings for immediate prediction |

### 7.2 Features and target

| Column | Meaning | Unit |
|---|---|---|
| PM2.5 | Fine particles (smoke, vehicle exhaust) | ug/m3 |
| PM10 | Coarse particles (dust, construction) | ug/m3 |
| NO2 | Nitrogen dioxide (vehicles, power plants) | ug/m3 |
| SO2 | Sulphur dioxide (coal, industry) | ug/m3 |
| CO | Carbon monoxide (incomplete burning) | mg/m3 |
| O3 | Ground-level ozone (formed in sunlight) | ug/m3 |
| **AQI (target)** | Air Quality Index | 0 to 500 |

### 7.3 Data preparation steps (in `train_model.py`)
1. Rename columns to short names (`PM2.5` to `pm25`, etc.).
2. Remove rows where AQI is missing (we cannot learn without the answer).
3. **Median imputation:** missing pollutant values are filled with the column median. We chose median over mean because pollution data has extreme spikes (Diwali, stubble burning) that would pull the mean upward.
4. 80% of rows for training, 20% for testing (`random_state=42` so results repeat).
5. For live data, a missing sensor is filled with the median of the same pollutant from other stations in the same city; if no station reports it, the training median is used.

Record the numbers from your own run (printed by `train_model.py` and saved in `analysis_summary.json`):

| Item | Value |
|---|---|
| Total rows used | [ ] |
| Missing PM2.5 values filled | [ ] |
| Missing PM10 values filled | [ ] |
| Missing NO2 / SO2 / CO / O3 values filled | [ ] |
| Training rows / Testing rows | [ ] / [ ] |

### 7.4 Licence
Data from data.gov.in is shared under the **Government Open Data License - India (GODL-India)**, which allows free use, including in projects and applications, as long as the source is acknowledged. We credit "CPCB via data.gov.in" on the dashboard footer and in this logbook. The Kaggle dataset is credited with its author and licence as shown on its Kaggle page.

### 7.5 Privacy and bias checks

| Check | Result |
|---|---|
| Does the data contain personal information? | No. Only pollutant readings, station names, cities and dates. |
| Does the app collect user data? | No login. The prediction history is stored only in the user's own browser (localStorage) and can be cleared with one click. |
| Is the API key kept secret? | Yes. It is stored in a `.env` file on the server and never sent to the browser; `.env` is excluded from GitHub using `.gitignore`. |
| Geographic bias | The historical dataset has more rows from large cities like Delhi and Ahmedabad; smaller towns are under-represented. We mention this as a limitation. |
| Time bias | Data is from 2015 to 2020; it includes the COVID lockdown months (cleaner air), which could slightly lower predictions. |
| Imputation bias | Filling with the median can hide a real local spike. We show users which pollutants were filled ("median-filled") so they know. |

---

## Stage 8: Build Your Prototype

### 8.1 Model training and selection

| Model | MAE | RMSE | R² |
|---|---|---|---|
| Linear Regression | [from your run] | [ ] | [ ] |
| Random Forest Regressor | [from your run] | [ ] | [ ] |

**MAE** = average size of the error in AQI points. **RMSE** = like MAE but punishes big mistakes more. **R²** = how much of the change in AQI the model explains (1.0 is perfect).

**Why Random Forest performed better:** the CPCB AQI is calculated with breakpoint bands and a "take the maximum" rule, which is not a straight line. Decision trees split the data into ranges, which matches this banded structure. The best model is saved as `aqi_model.pkl` using `joblib`.

**Feature importance:** [Copy from the dashboard chart, e.g. "PM2.5 contributed the most, followed by PM10", which matches CPCB reports that particulate matter is the prominent pollutant on most days in North India.]

### 8.2 System architecture

```
 +------------------------+        +-----------------------------+
 |  data/city_day.csv     |  --->  |  train_model.py             |
 |  (CPCB historical)     |        |  clean, impute, train, test |
 +------------------------+        +--------------+--------------+
                                                  | saves
                                                  v
                          aqi_model.pkl  +  analysis_summary.json
                                                  |
                                                  v loads at startup
 +------------------+   hourly JSON   +-----------------------------+
 |  data.gov.in     | <-------------- |  backend/main.py (FastAPI)  |
 |  CPCB live API   | --------------> |  /predict  /live-aqi        |
 +------------------+                 |  /analysis   (+15 min cache)|
                                      +--------------+--------------+
                                                     | JSON over HTTP
                                                     v
                                      +-----------------------------+
                                      | frontend/index.html +       |
                                      | script.js (Tailwind,        |
                                      | Chart.js, localStorage)     |
                                      +-----------------------------+
```

### 8.3 Tools and technologies

| Layer | Tool | Why we chose it |
|---|---|---|
| Machine learning | Python, pandas, scikit-learn, joblib | Free, taught in the 843 syllabus, easy to explain |
| Backend API | FastAPI + Uvicorn | Simple Python web server, auto-generates API docs at `/docs` |
| Live data | data.gov.in API, `requests` library | Official, free government data |
| Secret key | python-dotenv (`.env`) | Keeps the API key off the internet |
| Frontend | HTML5, Tailwind CSS (CDN), Vanilla JavaScript | No installation or build tools needed |
| Charts | Chart.js (CDN) | Free, interactive charts |
| Version control | GitHub | Sharing code and submission link |

### 8.4 Key features built
1. Six pollutant sliders with number boxes, three demo presets and automatic "what-if" prediction. Each slider track shows that pollutant's CPCB colour bands, and a chip shows its live sub-index.
2. Colour-coded AQI gauge with needle in official CPCB colours; the page background also tints to the current AQI colour.
3. "Path to cleaner air" panel: shows how much (in %) each pollutant must fall to bring the AQI to Satisfactory.
4. Prominent Pollutant badge with a plain-English explanation of its sources, and a Pollutant Impact (sub-index) chart.
5. Three role-specific advisories for all six AQI categories.
6. Live CPCB data for 7 cities, station dropdown, last update time, list of median-filled pollutants.
7. Historical tab: headline stat tiles, monthly trend shaded with CPCB category bands, seasonal averages, feature importance, model comparison, prediction history with Clear History.
8. Offline demo mode: if the backend is not running, the browser calculates AQI using the official CPCB formula and shows a yellow banner.

### 8.5 Screenshots
[Insert screenshots: (a) Predictor tab with a Severe result, (b) Live data for your city, (c) Historical Data & Analysis tab, (d) FastAPI `/docs` page.]

---

## Stage 9: Test Your Prototype

### 9.1 Test users
| # | Tester | Role | Device |
|---|---|---|---|
| 1 | [ ] | Parent | [Laptop / phone] |
| 2 | [ ] | PT teacher | [ ] |
| 3 | [ ] | Classmate | [ ] |
| 4 | [ ] | Elderly family member | [ ] |
| 5 | [ ] | Doctor / nurse | [ ] |

### 9.2 Test scenarios
1. Click "Severe Winter Day". Ask: "Should the school hold outdoor sports today?"
2. Fetch live data for your city. Ask: "Which pollutant is causing the problem right now?"
3. Move only the PM10 slider. Ask: "What happened and why?"
4. Ask an asthma patient to find the advice meant for them.
5. Open the Historical tab. Ask: "Which season has the worst air?"

### 9.3 Feedback questions (from the Cookbook)
1. What were you thinking as you used the tool?
2. How did it make you feel?
3. What confused you?
4. What surprised you?
5. What do you wish it would do, and why?

### 9.4 Observation log (Sample: replace with real observations)

| Tester | Task | What we observed | What they said | Action |
|---|---|---|---|---|
| [Parent] | Scenario 1 | Found the school advisory in about 10 seconds | "[The colour told me before I read the number.]" | Keep colour-first design |
| [Classmate] | Scenario 3 | Did not know what "sub-index" means | "[What is a sub-index?]" | Added axis label "highest one = AQI driver" |
| [Elderly user] | Scenario 4 | Struggled with small slider handles | "[Text is small.]" | Added number boxes beside sliders |
| [Teacher] | Scenario 2 | Unsure if the reading was current | "[Is this today's data?]" | Show station name and last-update time |

### 9.5 Evaluating the prototype

| Question (Cookbook) | Our answer |
|---|---|
| How well does the prototype solve the problem? | [e.g. 4 of 5 testers chose the correct precaution in all scenarios] |
| What must change to meet minimum requirements? | [ ] |
| What can wait for a later version? | SMS alerts, GPS, Hindi language option |

### 9.6 Refinements made after testing
1. [e.g. Added number inputs next to sliders for accuracy]
2. [e.g. Displayed "median-filled" pollutants so users trust live data]
3. [e.g. Made the advisory headings colour-coded by role]

**User sign-off:** [Names of testers who confirmed the final version works for them]

---

## Stage 10: Reflect as a Team

| Question | Our reflection |
|---|---|
| How did we collaborate? | [e.g. Twice-weekly meetings, GitHub for code, WhatsApp for quick decisions] |
| How did we work with each other? | [e.g. How disagreements on the design were resolved by voting] |
| How did we work with users and stakeholders? | [e.g. Interviews changed our advisory feature from one message to three role-specific ones] |
| What went well? | [ ] |
| What was difficult? | [e.g. Understanding the CPCB breakpoint table; API returning "NA" values] |
| What would we do differently? | [ ] |

Attach meeting logs and to-do lists if available.

---

## Stage 11: Reflect Individually

*(Each member writes their own section in their own words.)*

### [Name 1]
* **What surprised me during this project:** [ ]
* **What I learnt about AI:** [ ]
* **Thoughts on air pollution as a local community issue:** [ ]
* **My contribution:** [ ]

### [Name 2]
* **What surprised me during this project:** [ ]
* **What I learnt about AI:** [ ]
* **Thoughts on air pollution as a local community issue:** [ ]
* **My contribution:** [ ]

### [Name 3]
* **What surprised me during this project:** [ ]
* **What I learnt about AI:** [ ]
* **Thoughts on air pollution as a local community issue:** [ ]
* **My contribution:** [ ]

### [Name 4]
* **What surprised me during this project:** [ ]
* **What I learnt about AI:** [ ]
* **Thoughts on air pollution as a local community issue:** [ ]
* **My contribution:** [ ]

---

## Stage 12: Create a Video Pitch

**Length:** under 3 minutes. **Upload:** YouTube or Vimeo (add the link and password, if private, on page 1).

| Time | Speaker | Visual on screen | Script |
|---|---|---|---|
| 0:00 to 0:20 | [Name 1] | Team photo, then smoggy Delhi skyline | "Hi, we are Team VayuPredict from [School]. Last November, our school closed for days because of smog. We realised that most people see an AQI number, but don't know what it means for them or what to do. That's how VayuPredict was born." |
| 0:20 to 0:50 | [Name 3] | Screen recording of a govt AQI website; text overlays of the 6 gaps | "We studied government AQI websites and found six gaps. They only show what has already happened, compress everything into one number, show 'insufficient data' when sensors go offline, give the same advice to everyone, make history hard to read, and use 24-hour averages that react late. Parents, teachers, and asthma patients told us the same thing in interviews." |
| 0:50 to 1:50 | [Name 2] and [Name 4] | Live demo: fetch Delhi data, AQI card turns red, impact chart, advisories, move a slider | "VayuPredict pulls live hourly readings from CPCB stations through the data.gov.in API. If a sensor is missing, we fill it with the median of nearby stations. Our Random Forest model, trained on [X] days of CPCB data, predicts the AQI with an R² of [Y], much better than Linear Regression. You can see the prominent pollutant, which pollutant is driving the score, and three separate advisories for the general public, schools and vulnerable groups. Move a slider and you instantly see 'what if'." |
| 1:50 to 2:15 | [Name 3] | Clips of user testing, quotes on screen | "We tested with [5] users: a parent, a PT teacher, classmates and a senior citizen. Based on their feedback we added number boxes, last-update times and labels showing which values were filled in." |
| 2:15 to 2:40 | [Name 1] | Team roles slide; data ethics slide | "Our team combined a data expert, designers, a coder and testers. We used only open government data under the GODL licence, collect no personal data, and keep our API key secure." |
| 2:40 to 3:00 | All | Future scope slide, then team waving | "Next, we want to add next-day forecasting, Hindi language support and WhatsApp alerts for schools. Our dream is for every school in India to check VayuPredict before sending children outside. Thank you!" |

**Filming checklist:** clear audio (record in a quiet room), screen recordings at full resolution, subtitles on, final length checked to be under 3:00.

---

## References
1. CBSE, *Artificial Intelligence Projects Cookbook, Subject Code 843, Classes XI & XII*, cbseacademic.nic.in.
2. Central Pollution Control Board, *National Air Quality Index* (breakpoints and categories), cpcb.nic.in.
3. Open Government Data Platform India, *Real time Air Quality Index from various locations*, data.gov.in.
4. Kaggle, *Air Quality Data in India (2015 to 2020)*, compiled from CPCB data.
5. United Nations, *Sustainable Development Goals 3, 11 and 13*, sdgs.un.org.
6. scikit-learn, FastAPI and Chart.js official documentation.
