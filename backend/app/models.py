"""
models.py
---------
SQLAlchemy ORM models for the SQLite database.
"""

from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String

from app.database import Base


class PredictionHistory(Base):
    """Stores every prediction request/response for auditing, analytics,
    and the dashboard's 'recent predictions' feature."""

    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    nitrogen = Column(Float, nullable=False)
    phosphorus = Column(Float, nullable=False)
    potassium = Column(Float, nullable=False)
    temperature = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    ph = Column(Float, nullable=False)
    rainfall = Column(Float, nullable=False)

    predicted_crop = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    model_used = Column(String, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow)
