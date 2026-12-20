import asyncio
from datetime import datetime, timezone

from app.services.weather_service import get_weather_data
from app.services.air_quality_service import get_air_quality_data


async def get_environment_data(
    latitude: float,
    longitude: float
) -> dict:

    weather, air_quality = await asyncio.gather(
        get_weather_data(latitude, longitude),
        get_air_quality_data(latitude, longitude)
    )

    return {
        "location": {
            "latitude": latitude,
            "longitude": longitude,
            "timezone": weather.get("timezone")
        },
        "metadata": {
            "source": "Open-Meteo",
            "fetched_at": datetime.now(timezone.utc).isoformat(),
            "aqi_standard": "US AQI"
        },
        "weather": {
            "current": weather.get("current", {}),
            "current_units": weather.get("current_units", {}),
            "hourly": weather.get("hourly", {}),
            "hourly_units": weather.get("hourly_units", {})
        },
        "air_quality": {
            "current": air_quality.get("current", {}),
            "current_units": air_quality.get("current_units", {}),
            "hourly": air_quality.get("hourly", {}),
            "hourly_units": air_quality.get("hourly_units", {})
        }
    }