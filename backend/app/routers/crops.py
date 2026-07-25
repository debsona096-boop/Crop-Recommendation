"""
routers/crops.py
-----------------
Endpoints for browsing the crop knowledge base independent of prediction.
"""

from fastapi import APIRouter, HTTPException

from app.ml.crop_data import get_crop_info, list_all_crops
from app.schemas import CropInfoResponse

router = APIRouter(prefix="/api/crops", tags=["Crops"])


@router.get("", response_model=list)
def get_all_crops():
    """Return the list of all supported crop names."""
    return list_all_crops()


@router.get("/{crop_name}", response_model=CropInfoResponse)
def get_crop_details(crop_name: str):
    """Return full agronomic details for a single crop."""
    info = get_crop_info(crop_name)
    if info["description"].startswith("No detailed information"):
        raise HTTPException(status_code=404, detail=f"Crop '{crop_name}' not found in knowledge base.")
    return CropInfoResponse(crop=crop_name.lower(), **info)
