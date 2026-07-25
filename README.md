# 🌾 AgriSense — Crop Recommendation System

An end-to-end, production-style **Crop Recommendation System** that uses machine
learning to suggest the most suitable crop for a given plot of land based on
soil nutrients (Nitrogen, Phosphorus, Potassium), soil pH, and local climate
(temperature, humidity, rainfall) — complete with fertilizer, irrigation,
harvest, and organic farming guidance.

Built as a full-stack internship/academic project with a **React + Tailwind CSS**
frontend, a **FastAPI** backend, a **Scikit-learn / XGBoost** ML pipeline, and a
**SQLite** database for prediction history.

![Python](https://img.shields.io/badge/Python-3.11-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.111-teal)
![React](https://img.shields.io/badge/React-18-61DAFB)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

- 🎯 **Crop prediction** from 7 soil/climate parameters with a confidence score
- 🧠 **4 ML models compared automatically** — Decision Tree, Random Forest, SVM, XGBoost — with the best one (by F1-score) auto-selected and persisted
- 📊 **Model insights dashboard** — accuracy/precision/recall/F1 comparison, confusion matrix, feature importance
- 🌱 **Actionable agronomic guidance** per crop — growing tips, fertilizer & irrigation recommendations, harvest period, market demand, disease prevention, organic farming tips
- 📚 **Crop library** — browse detailed info for all 22 supported crops
- 🕘 **Prediction history** — every request is logged to SQLite and browsable in the UI
- 🌙 **Dark mode**, responsive layout, and subtle animations throughout
- 🐳 **Docker & docker-compose** support for one-command deployment
- 📖 **Full REST API documentation** via Swagger/OpenAPI (`/docs`) plus hand-written docs

---

## 🏗️ Architecture

```
┌──────────────────┐        REST/JSON        ┌───────────────────┐        ┌───────────────┐
│  React + Tailwind │  <-------------------->  │      FastAPI       │ <----> │   SQLite DB   │
│    (frontend)     │      /api/* endpoints    │     (backend)      │        │ (predictions) │
└──────────────────┘                          └─────────┬──────────┘        └───────────────┘
                                                          │
                                                          ▼
                                              ┌───────────────────────┐
                                              │  Scikit-learn / XGBoost │
                                              │  best_model.pkl + scaler│
                                              └───────────────────────┘
```

See `docs/API_DOCUMENTATION.md` for the full endpoint reference and
`report/` for the complete internship report covering architecture,
data preprocessing, model selection rationale, and evaluation in depth.

---

## 📁 Project Structure

```
crop-recommendation-system/
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI app entrypoint
│   │   ├── config.py              # Environment-based settings
│   │   ├── database.py            # SQLAlchemy engine/session
│   │   ├── models.py              # ORM models (PredictionHistory)
│   │   ├── schemas.py             # Pydantic request/response schemas
│   │   ├── logger.py              # Rotating file + console logging
│   │   ├── routers/
│   │   │   ├── predict.py         # POST /api/predict
│   │   │   ├── crops.py           # GET  /api/crops, /api/crops/{name}
│   │   │   └── stats.py           # GET  /api/stats, /api/dataset-stats, /api/history
│   │   └── ml/
│   │       ├── train.py           # Trains & compares all 4 models
│   │       ├── predict.py         # Loads artifacts, runs inference
│   │       └── crop_data.py       # Agronomic knowledge base (22 crops)
│   ├── data/
│   │   ├── generate_dataset.py    # Synthetic dataset generator
│   │   └── Crop_recommendation.csv
│   ├── models/                    # best_model.pkl, scaler.pkl, metrics.json, charts
│   ├── notebooks/
│   │   └── model_training.ipynb   # Full EDA + training walkthrough (executed)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/                 # Dashboard, Predict, CropLibrary, Insights, History
│   │   ├── components/            # Navbar, PredictionForm, ResultCard, StatCard, Footer
│   │   ├── context/ThemeContext.jsx
│   │   └── api/client.js          # Axios API client
│   ├── package.json
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── nginx.conf
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── INSTALLATION_GUIDE.md
│   └── USER_MANUAL.md
├── report/
│   └── Internship_Report.docx     # 30+ page internship report
├── docker-compose.yml
├── LICENSE
└── README.md
```

---

## 🚀 Quick Start

### Option A — Docker Compose (recommended)

```bash
git clone <your-repo-url> crop-recommendation-system
cd crop-recommendation-system
docker compose up --build
```

- Frontend → http://localhost
- Backend API docs → http://localhost:8000/docs

### Option B — Manual (local development)

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python data/generate_dataset.py     # generates Crop_recommendation.csv
python app/ml/train.py              # trains models, saves best_model.pkl
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Visit **http://localhost:5173**. Full step-by-step instructions (including
troubleshooting) are in `docs/INSTALLATION_GUIDE.md`.

---

## 🧪 Machine Learning Pipeline

| Step | Detail |
|---|---|
| Dataset | 2,200 samples across 22 crops, 7 features (N, P, K, temperature, humidity, ph, rainfall) |
| Preprocessing | Label encoding of target, `StandardScaler` on features, 80/20 stratified split |
| Models trained | Decision Tree, Random Forest, SVM (RBF kernel), XGBoost |
| Evaluation | Accuracy, Precision, Recall, F1-score (weighted), 5-fold CV, Confusion Matrix |
| Model selection | Best weighted F1-score on held-out test set is auto-selected and persisted |
| Artifacts | `best_model.pkl`, `scaler.pkl`, `label_encoder.pkl`, `metrics.json`, confusion matrix & feature importance PNGs |

Run `python app/ml/train.py` any time to retrain — it regenerates every
artifact the API and frontend depend on.

> **Note on the dataset:** `Crop_recommendation.csv` is synthetically generated
> (`data/generate_dataset.py`) from agronomically-informed per-crop
> distributions so that the dataset is original and freely redistributable
> with this repository, while remaining structurally and statistically
> representative of real soil/climate crop-suitability data.

---

## 📖 Documentation

- [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md) — full REST endpoint reference
- [`docs/INSTALLATION_GUIDE.md`](docs/INSTALLATION_GUIDE.md) — setup for Docker & manual environments
- [`docs/USER_MANUAL.md`](docs/USER_MANUAL.md) — how to use every dashboard feature
- [`report/Internship_Report.docx`](report/) — full internship report (architecture, literature review, evaluation, etc.)
- Interactive API docs at `/docs` (Swagger) and `/redoc` once the backend is running

---

## 🛠️ Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Recharts, React Router, Axios, Lucide Icons
**Backend:** FastAPI, Pydantic, SQLAlchemy, Uvicorn
**ML:** Scikit-learn, XGBoost, Pandas, NumPy, Matplotlib, Seaborn, Joblib
**Database:** SQLite
**DevOps:** Docker, docker-compose, Nginx

---

## 🧾 License

This project is licensed under the [MIT License](LICENSE).

## 🙏 Acknowledgements

Built as an internship/academic demonstration project applying supervised
machine learning to precision agriculture.
