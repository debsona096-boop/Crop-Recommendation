"""
main.py
-------
FastAPI application entrypoint for the Crop Recommendation System.
Wires together routers, CORS, database initialization, exception handlers,
and static file serving for generated charts (confusion matrix, feature
importance plots produced by app/ml/train.py).
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine
from app.logger import logger
from app.ml.predict import predictor
from app.routers import crops, predict, stats


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables ensured.")
    if predictor.is_ready():
        logger.info("ML model '%s' ready for inference.", predictor.model_name)
    else:
        logger.warning("ML model not loaded - run `python app/ml/train.py` before serving predictions.")
    yield
    # Shutdown
    logger.info("Shutting down Crop Recommendation API.")


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "REST API for the Crop Recommendation System. Provides ML-powered crop "
        "predictions from soil (N, P, K, pH) and climate (temperature, humidity, "
        "rainfall) parameters, along with agronomic guidance, model performance "
        "statistics, and dataset insights."
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve generated model charts (confusion matrix, feature importance) as static files
app.mount("/static/models", StaticFiles(directory=settings.MODELS_DIR), name="model-assets")

app.include_router(predict.router)
app.include_router(crops.router)
app.include_router(stats.router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception on %s %s", request.method, request.url)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected internal error occurred. Please try again later."},
    )


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Crop Recommendation System API",
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "model_loaded": predictor.is_ready(),
        "version": settings.APP_VERSION,
    }
