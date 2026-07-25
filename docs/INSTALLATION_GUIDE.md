# Installation Guide — Crop Recommendation System

This guide covers two ways to run the project: **Docker Compose** (fastest,
recommended for evaluation/submission) and **manual local setup** (best for
active development).

---

## Prerequisites

| Requirement | Docker method | Manual method |
|---|---|---|
| Docker & Docker Compose | ✅ Required | ❌ Not needed |
| Python 3.11+ | ❌ Not needed | ✅ Required |
| Node.js 18+ / npm | ❌ Not needed | ✅ Required |
| Git | ✅ Recommended | ✅ Recommended |

---

## Method 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <your-repo-url> crop-recommendation-system
   cd crop-recommendation-system
   ```

2. **Build and start both services**
   ```bash
   docker compose up --build
   ```
   This will:
   - Build the backend image, which generates the dataset and **trains all
     four ML models at build time**, so the container starts ready to serve
     predictions.
   - Build the frontend image (Vite production build served by Nginx).

3. **Access the application**
   - Frontend dashboard: http://localhost
   - Backend API + Swagger docs: http://localhost:8000/docs

4. **Stop the application**
   ```bash
   docker compose down
   ```

5. **Rebuild after code changes**
   ```bash
   docker compose up --build --force-recreate
   ```

### Troubleshooting Docker

| Symptom | Fix |
|---|---|
| `port is already allocated` | Another process is using port 80/8000. Change the host port in `docker-compose.yml`, e.g. `"8080:80"`. |
| Frontend loads but predictions fail | Check `docker compose logs backend` — ensure model training completed during build. |
| Slow first build | XGBoost/scikit-learn wheels are large; subsequent builds are cached and much faster. |

---

## Method 2: Manual Local Setup

### Step 1 — Backend (FastAPI + ML)

```bash
cd backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env if you need to change ports, CORS origins, etc.

# Generate the dataset (creates data/Crop_recommendation.csv)
python data/generate_dataset.py

# Train all 4 models and select/save the best one
python app/ml/train.py
# Expect output similar to:
#   decision_tree   acc=0.9000 ...
#   random_forest   acc=0.9523 ... <== BEST
#   svm             acc=0.9500 ...
#   xgboost         acc=0.9341 ...

# Start the API server
uvicorn app.main:app --reload --port 8000
```

Verify it's running: open http://localhost:8000/docs — you should see the
interactive Swagger UI with all endpoints.

### Step 2 — Frontend (React + Tailwind)

Open a **new terminal** (keep the backend running):

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start the dev server
npm run dev
```

Visit **http://localhost:5173**. The Vite dev server proxies `/api` and
`/static` requests to the backend on port 8000 (see `vite.config.js`), so no
additional CORS configuration is needed in development.

### Step 3 — Production Build (optional)

```bash
cd frontend
npm run build      # outputs static files to frontend/dist/
npm run preview    # serve the production build locally to sanity-check it
```

---

## Common Issues

| Symptom | Likely Cause | Fix |
|---|---|---|
| `Model artifacts not found` / `503` errors from `/api/predict` | `train.py` hasn't been run yet | `python app/ml/train.py` inside `backend/` |
| `ModuleNotFoundError: No module named 'xgboost'` | XGBoost not installed | `pip install xgboost` — the app still works without it (falls back to the other 3 models) |
| CORS errors in browser console | Frontend origin not in `ALLOWED_ORIGINS` | Add your frontend URL to `ALLOWED_ORIGINS` in `backend/.env` |
| `sqlite3.OperationalError: unable to open database file` | Missing write permissions in backend directory | Ensure the process has write access to `backend/` (for `crop_data.db`) |
| Frontend shows blank charts on Model Insights page | Backend hasn't trained a model yet | Run `train.py`, then refresh |

---

## Environment Variables Reference

### Backend (`backend/.env`)
| Variable | Default | Description |
|---|---|---|
| `APP_NAME` | Crop Recommendation System API | Displayed in Swagger docs |
| `ENVIRONMENT` | development | `development` or `production` |
| `DEBUG` | true | Enables verbose error responses |
| `ALLOWED_ORIGINS` | http://localhost:5173,http://localhost:3000 | Comma-separated CORS origins |
| `DATABASE_URL` | sqlite:///./crop_data.db | SQLAlchemy connection string |
| `MODELS_DIR` | ./models | Where trained model artifacts are read from |
| `DATASET_PATH` | ./data/Crop_recommendation.csv | Dataset location |
| `LOG_LEVEL` | INFO | Python logging level |
| `LOG_FILE` | ./logs/app.log | Rotating log file path |

### Frontend (`frontend/.env`)
| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE_URL` | /api | Base path for API calls (proxied in dev) |
