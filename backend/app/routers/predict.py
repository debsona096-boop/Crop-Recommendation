"""
routers/predict.py
-------------------
Endpoints related to crop prediction.
"""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.logger import logger
from app.ml.predict import ModelNotLoadedError, predictor
from app.models import PredictionHistory
from app.schemas import PredictionRequest, PredictionResponse

router = APIRouter(prefix="/api", tags=["Prediction"])


@router.post("/predict", response_model=PredictionResponse)
def predict_crop(request: PredictionRequest, db: Session = Depends(get_db)):
    """Predict the most suitable crop given soil and climate parameters."""
    try:
        features = {
            "nitrogen": request.nitrogen,
            "phosphorus": request.phosphorus,
            "potassium": request.potassium,
            "temperature": request.temperature,
            "humidity": request.humidity,
            "ph": request.ph,
            "rainfall": request.rainfall,
        }
        crop, confidence, top_predictions = predictor.predict(features)
        info = predictor.enrich_prediction(crop)

        # Persist to history (best-effort; do not fail the request if this fails)
        try:
            history_entry = PredictionHistory(
                nitrogen=request.nitrogen,
                phosphorus=request.phosphorus,
                potassium=request.potassium,
                temperature=request.temperature,
                humidity=request.humidity,
                ph=request.ph,
                rainfall=request.rainfall,
                predicted_crop=crop,
                confidence=confidence,
                model_used=predictor.model_name,
            )
            db.add(history_entry)
            db.commit()
        except Exception as db_err:  # pragma: no cover
            logger.error("Failed to persist prediction history: %s", db_err)
            db.rollback()

        return PredictionResponse(
            predicted_crop=crop,
            confidence=confidence,
            top_predictions=top_predictions,
            model_used=predictor.model_name,
            description=info["description"],
            growing_tips=info["growing_tips"],
            fertilizer_recommendation=info["fertilizer"],
            irrigation_recommendation=info["irrigation"],
            harvest_period=info["harvest_period"],
            market_demand=info["market_demand"],
            disease_prevention=info["disease_prevention"],
            organic_farming_tips=info["organic_tips"],
            timestamp=datetime.utcnow(),
        )

    except ModelNotLoadedError as e:
        logger.error("Model not loaded: %s", e)
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:  # pragma: no cover
        logger.exception("Unexpected error during prediction")
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
