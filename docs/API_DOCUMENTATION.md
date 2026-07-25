# API Documentation — Crop Recommendation System

Base URL (local development): `http://localhost:8000`
Interactive Swagger UI: `http://localhost:8000/docs`
ReDoc: `http://localhost:8000/redoc`

All request/response bodies are JSON. All endpoints are prefixed with `/api`
except the root and health check.

---

## Table of Contents
1. [Health & Root](#health--root)
2. [POST /api/predict](#post-apipredict)
3. [GET /api/crops](#get-apicrops)
4. [GET /api/crops/{crop_name}](#get-apicropscrop_name)
5. [GET /api/stats](#get-apistats)
6. [GET /api/dataset-stats](#get-apidataset-stats)
7. [GET /api/history](#get-apihistory)
8. [Error Format](#error-format)

---

## Health & Root

### `GET /`
Returns basic API metadata and links.

**Response 200**
```json
{
  "message": "Crop Recommendation System API",
  "docs": "/docs",
  "health": "/api/health"
}
```

### `GET /api/health`
Health check used by Docker/monitoring.

**Response 200**
```json
{
  "status": "healthy",
  "model_loaded": true,
  "version": "1.0.0"
}
```

---

## POST /api/predict

Predicts the most suitable crop for given soil and climate parameters.

### Request Body

| Field | Type | Range | Description |
|---|---|---|---|
| `nitrogen` | float | 0–200 | Soil nitrogen content (kg/ha) |
| `phosphorus` | float | 0–200 | Soil phosphorus content (kg/ha) |
| `potassium` | float | 0–250 | Soil potassium content (kg/ha) |
| `temperature` | float | -10–60 | Ambient temperature (°C) |
| `humidity` | float | 0–100 | Relative humidity (%) |
| `ph` | float | 3–10 | Soil pH |
| `rainfall` | float | 0–500 | Rainfall (mm) |

**Example request**
```json
{
  "nitrogen": 90,
  "phosphorus": 42,
  "potassium": 43,
  "temperature": 20.87,
  "humidity": 82.0,
  "ph": 6.5,
  "rainfall": 202.9
}
```

**Example response — 200 OK**
```json
{
  "predicted_crop": "rice",
  "confidence": 0.9231,
  "top_predictions": [
    { "crop": "rice", "probability": 0.9231 },
    { "crop": "jute", "probability": 0.0524 },
    { "crop": "coffee", "probability": 0.0102 }
  ],
  "model_used": "random_forest",
  "description": "Rice is a staple cereal crop grown widely in flooded lowland fields...",
  "growing_tips": ["Maintain standing water of 5-10cm during vegetative growth", "..."],
  "fertilizer_recommendation": "Apply NPK in a 4:2:1 ratio; split nitrogen dose into 3 applications.",
  "irrigation_recommendation": "Flood irrigation; keep field submerged until 2 weeks before harvest.",
  "harvest_period": "110-150 days after sowing, depending on variety.",
  "market_demand": "Very High - staple food crop with consistent year-round demand.",
  "disease_prevention": ["Use certified disease-free seeds", "..."],
  "organic_farming_tips": ["Use farmyard manure and green manure before transplanting", "..."],
  "timestamp": "2026-01-15T10:32:11.123456"
}
```

**Error responses**
- `422 Unprocessable Entity` — validation failure (e.g. `ph` out of range)
- `503 Service Unavailable` — model artifacts not found/loaded (run `train.py` first)
- `500 Internal Server Error` — unexpected server error

---

## GET /api/crops

Returns the list of all supported crop names.

**Response 200**
```json
["apple", "banana", "blackgram", "chickpea", "..."]
```

---

## GET /api/crops/{crop_name}

Returns full agronomic details for a single crop (case-insensitive).

**Example:** `GET /api/crops/mango`

**Response 200**
```json
{
  "crop": "mango",
  "description": "Mango is a long-lived tropical fruit tree...",
  "growing_tips": ["Plant grafted saplings for early and reliable fruiting", "..."],
  "fertilizer": "Apply balanced NPK annually, increasing potassium during fruit development.",
  "irrigation": "Moderate irrigation; withhold water before flowering to induce blooming.",
  "harvest_period": "100-150 days after flowering; trees mature to full bearing by year 5-8.",
  "market_demand": "Very High - major export fruit with strong global demand.",
  "disease_prevention": ["Monitor for anthracnose and powdery mildew", "..."],
  "organic_tips": ["Apply well-rotted farmyard manure annually", "..."]
}
```

**Error responses**
- `404 Not Found` — crop not present in the knowledge base

---

## GET /api/stats

Returns model comparison metrics and feature importance for the trained models.

**Response 200**
```json
{
  "best_model": "random_forest",
  "dataset_shape": [2200, 8],
  "classes": ["apple", "banana", "..."],
  "features": ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"],
  "models": {
    "decision_tree": { "accuracy": 0.90, "precision": 0.9065, "recall": 0.90, "f1_score": 0.9006, "cv_mean_accuracy": 0.8818, "cv_std_accuracy": 0.012, "train_time_seconds": 0.006 },
    "random_forest": { "accuracy": 0.9523, "precision": 0.9531, "recall": 0.9523, "f1_score": 0.9520, "cv_mean_accuracy": 0.94, "cv_std_accuracy": 0.01, "train_time_seconds": 0.79 },
    "svm": { "...": "..." },
    "xgboost": { "...": "..." }
  },
  "feature_importance": { "rainfall": 0.21, "humidity": 0.19, "K": 0.17, "...": "..." }
}
```

**Error responses**
- `503 Service Unavailable` — metrics.json not found (run `train.py` first)

---

## GET /api/dataset-stats

Returns descriptive statistics about the training dataset (used by the
dashboard's overview cards).

**Response 200**
```json
{
  "total_samples": 2200,
  "total_crops": 22,
  "samples_per_crop": { "rice": 100, "maize": 100, "...": 100 },
  "feature_statistics": {
    "N": { "mean": 50.55, "min": 0.0, "max": 140.0, "std": 36.9 },
    "...": { "...": "..." }
  }
}
```

---

## GET /api/history

Returns the most recent prediction requests, newest first.

**Query Parameters**

| Param | Type | Default | Range | Description |
|---|---|---|---|---|
| `limit` | int | 20 | 1–200 | Max number of records to return |

**Response 200**
```json
[
  {
    "id": 42,
    "predicted_crop": "rice",
    "confidence": 0.9231,
    "model_used": "random_forest",
    "created_at": "2026-01-15T10:32:11.123456"
  }
]
```

---

## Error Format

All error responses follow FastAPI's standard shape:

```json
{
  "detail": "Human-readable error message"
}
```

Validation errors (`422`) return FastAPI's default Pydantic error array under
`detail`, listing the offending field(s) and constraint violated.
