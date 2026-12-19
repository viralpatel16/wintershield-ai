
import httpx

from fastapi import APIRouter, HTTPException, Query

from app.services.weather_service import get_weather_data


router = APIRouter(
    prefix="/api/v1/weather",
    tags=["Weather"]
)


@router.get("/")
async def fetch_weather(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):

    try:

        data = await get_weather_data(
            latitude,
            longitude
        )

        return {
            "status": "success",
            "source": "Open-Meteo",
            "data": data
        }

    except httpx.TimeoutException:

        raise HTTPException(
            status_code=504,
            detail="Weather API request timed out."
        )

    except httpx.HTTPError:

        raise HTTPException(
            status_code=502,
            detail="Unable to fetch weather data."
        )
