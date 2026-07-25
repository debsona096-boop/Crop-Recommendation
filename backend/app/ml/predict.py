"""
predict.py
----------
Loads the trained model artifacts (best model, scaler, label encoder, and
metrics summary) once at startup and exposes a simple predict() function
used by the API layer. Falls back gracefully with clear errors if artifacts
are missing (e.g. `train.py` hasn't been run yet).
"""

import json
import os
from typing import Dict, List, Tuple

import joblib
import numpy as np

from app.config import settings
from app.logger import logger
from app.ml.crop_data import get_crop_info

FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


class ModelNotLoadedError(Exception):
    pass


class CropPredictor:
    def __init__(self, models_dir: str = settings.MODELS_DIR):
        self.models_dir = models_dir
        self.model = None
        self.scaler = None
        self.label_encoder = None
        self.metrics: Dict = {}
        self.model_name = "unknown"
        self._load()

    def _load(self):
        model_path = os.path.join(self.models_dir, "best_model.pkl")
        scaler_path = os.path.join(self.models_dir, "scaler.pkl")
        encoder_path = os.path.join(self.models_dir, "label_encoder.pkl")
        metrics_path = os.path.join(self.models_dir, "metrics.json")

        if not all(os.path.exists(p) for p in [model_path, scaler_path, encoder_path]):
            logger.warning(
                "Model artifacts not found in %s. Run `python app/ml/train.py` first.",
                self.models_dir,
            )
            return

        self.model = joblib.load(model_path)
        self.scaler = joblib.load(scaler_path)
        self.label_encoder = joblib.load(encoder_path)

        if os.path.exists(metrics_path):
            with open(metrics_path) as f:
                self.metrics = json.load(f)
            self.model_name = self.metrics.get("best_model", type(self.model).__name__)
        else:
            self.model_name = type(self.model).__name__

        logger.info("Loaded model '%s' from %s", self.model_name, self.models_dir)

    def is_ready(self) -> bool:
        return self.model is not None and self.scaler is not None and self.label_encoder is not None

    def predict(self, features: Dict[str, float]) -> Tuple[str, float, List[Dict]]:
        """Returns (predicted_crop, confidence, top_5_predictions)."""
        if not self.is_ready():
            raise ModelNotLoadedError(
                "ML model is not loaded. Please run the training script (app/ml/train.py) first."
            )

        ordered = [
            features["nitrogen"],
            features["phosphorus"],
            features["potassium"],
            features["temperature"],
            features["humidity"],
            features["ph"],
            features["rainfall"],
        ]
        X = np.array(ordered).reshape(1, -1)
        X_scaled = self.scaler.transform(X)

        if hasattr(self.model, "predict_proba"):
            probabilities = self.model.predict_proba(X_scaled)[0]
        else:
            # Fallback: one-hot the hard prediction (e.g. models without predict_proba)
            pred_idx = self.model.predict(X_scaled)[0]
            probabilities = np.zeros(len(self.label_encoder.classes_))
            probabilities[pred_idx] = 1.0

        top_indices = np.argsort(probabilities)[::-1][:5]
        top_predictions = [
            {
                "crop": self.label_encoder.inverse_transform([idx])[0],
                "probability": round(float(probabilities[idx]), 4),
            }
            for idx in top_indices
        ]

        best_idx = top_indices[0]
        predicted_crop = self.label_encoder.inverse_transform([best_idx])[0]
        confidence = round(float(probabilities[best_idx]), 4)

        return predicted_crop, confidence, top_predictions

    def enrich_prediction(self, crop: str) -> Dict:
        return get_crop_info(crop)

    def get_metrics(self) -> Dict:
        return self.metrics


# Singleton instance used across the app
predictor = CropPredictor()
