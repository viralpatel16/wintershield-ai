
import httpx

from fastapi import APIRouter, HTTPException, Query

from app.services.air_quality_service import (
    get_air_quality_data
)


router = APIRouter(
    prefix="/api/v1/air-quality",
    tags=["Air Quality"]
)


@router.get("/")
async def fetch_air_quality(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):

    try:

        data = await get_air_quality_data(
            latitude,
            longitude
        )

        return {
            "status": "success",
            "source": "Open-Meteo",
            "aqi_standard": "US AQI",
            "data": data
        }

    except httpx.TimeoutException:

        raise HTTPException(
            status_code=504,
            detail="Air quality API request timed out."
        )

    except httpx.HTTPError:

        raise HTTPException(
            status_code=502,
            detail="Unable to fetch air quality data."
        )
