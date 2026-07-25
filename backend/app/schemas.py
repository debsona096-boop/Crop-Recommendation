"""
schemas.py
----------
Pydantic models used for request validation and response serialization
across the REST API.
"""

from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel, Field, field_validator


class PredictionRequest(BaseModel):
    nitrogen: float = Field(..., ge=0, le=200, description="Nitrogen content in soil (kg/ha)")
    phosphorus: float = Field(..., ge=0, le=200, description="Phosphorus content in soil (kg/ha)")
    potassium: float = Field(..., ge=0, le=250, description="Potassium content in soil (kg/ha)")
    temperature: float = Field(..., ge=-10, le=60, description="Ambient temperature in Celsius")
    humidity: float = Field(..., ge=0, le=100, description="Relative humidity in %")
    ph: float = Field(..., ge=0, le=14, description="Soil pH value")
    rainfall: float = Field(..., ge=0, le=500, description="Rainfall in mm")

    @field_validator("ph")
    @classmethod
    def validate_ph_range(cls, v):
        if v < 3 or v > 10:
            raise ValueError("pH value seems physically unrealistic for agricultural soil (expected 3-10)")
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "nitrogen": 90,
                "phosphorus": 42,
                "potassium": 43,
                "temperature": 20.87,
                "humidity": 82.0,
                "ph": 6.5,
                "rainfall": 202.9,
            }
        }


class CropProbability(BaseModel):
    crop: str
    probability: float


class PredictionResponse(BaseModel):
    predicted_crop: str
    confidence: float
    top_predictions: List[CropProbability]
    model_used: str
    description: str
    growing_tips: List[str]
    fertilizer_recommendation: str
    irrigation_recommendation: str
    harvest_period: str
    market_demand: str
    disease_prevention: List[str]
    organic_farming_tips: List[str]
    timestamp: datetime


class CropInfoResponse(BaseModel):
    crop: str
    description: str
    growing_tips: List[str]
    fertilizer: str
    irrigation: str
    harvest_period: str
    market_demand: str
    disease_prevention: List[str]
    organic_tips: List[str]


class ModelMetrics(BaseModel):
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    cv_mean_accuracy: Optional[float] = None
    cv_std_accuracy: Optional[float] = None
    train_time_seconds: Optional[float] = None


class StatsResponse(BaseModel):
    best_model: str
    dataset_shape: List[int]
    classes: List[str]
    features: List[str]
    models: Dict[str, ModelMetrics]
    feature_importance: Optional[Dict[str, float]] = None


class HistoryItem(BaseModel):
    id: int
    predicted_crop: str
    confidence: float
    model_used: str
    created_at: datetime

    class Config:
        from_attributes = True


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    version: str
