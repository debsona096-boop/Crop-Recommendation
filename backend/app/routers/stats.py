"""
routers/stats.py
-----------------
Endpoints powering the dashboard's analytics views: model comparison
metrics, feature importance, dataset statistics, and prediction history.
"""

import os

import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.ml.predict import predictor
from app.models import PredictionHistory
from app.schemas import HistoryItem, StatsResponse

router = APIRouter(prefix="/api", tags=["Statistics"])


@router.get("/stats", response_model=StatsResponse)
def get_model_stats():
    """Return model comparison metrics, best model, and feature importance."""
    metrics = predictor.get_metrics()
    if not metrics:
        raise HTTPException(
            status_code=503,
            detail="Model metrics unavailable. Run app/ml/train.py to train models first.",
        )
    return StatsResponse(**metrics)


@router.get("/dataset-stats")
def get_dataset_stats():
    """Return descriptive statistics about the training dataset."""
    if not os.path.exists(settings.DATASET_PATH):
        raise HTTPException(status_code=404, detail="Dataset file not found.")

    df = pd.read_csv(settings.DATASET_PATH)
    numeric_cols = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]

    return {
        "total_samples": len(df),
        "total_crops": int(df["label"].nunique()),
        "samples_per_crop": df["label"].value_counts().to_dict(),
        "feature_statistics": {
            col: {
                "mean": round(float(df[col].mean()), 2),
                "min": round(float(df[col].min()), 2),
                "max": round(float(df[col].max()), 2),
                "std": round(float(df[col].std()), 2),
            }
            for col in numeric_cols
        },
    }


@router.get("/history", response_model=list[HistoryItem])
def get_prediction_history(
    limit: int = Query(20, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """Return the most recent prediction requests, newest first."""
    records = (
        db.query(PredictionHistory)
        .order_by(PredictionHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return records
