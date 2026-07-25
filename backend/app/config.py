"""
config.py
---------
Centralized application configuration, loaded from environment variables
(with sensible defaults) via python-dotenv. Keeping all tunables in one
place makes the app 12-factor friendly and Docker-ready.
"""

import os
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "Crop Recommendation System API")
    APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"

    # CORS
    ALLOWED_ORIGINS: list = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'crop_data.db')}")

    # ML model artifacts
    MODELS_DIR: str = os.getenv("MODELS_DIR", os.path.join(BASE_DIR, "models"))
    DATASET_PATH: str = os.getenv("DATASET_PATH", os.path.join(BASE_DIR, "data", "Crop_recommendation.csv"))

    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    LOG_FILE: str = os.getenv("LOG_FILE", os.path.join(BASE_DIR, "logs", "app.log"))


settings = Settings()
