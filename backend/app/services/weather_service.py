
import httpx

WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast"


async def get_weather_data(latitude: float, longitude: float):

    params = {
        "latitude": latitude,
        "longitude": longitude,

        "current": ",".join([
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "precipitation",
            "rain",
            "snowfall",
            "weather_code",
            "wind_speed_10m",
            "wind_gusts_10m",
            "is_day"
        ]),

        "hourly": ",".join([
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "dew_point_2m",
            "visibility",
            "precipitation_probability",
            "precipitation",
            "weather_code",
            "wind_speed_10m",
            "wind_gusts_10m"
        ]),

        "temperature_unit": "celsius",
        "wind_speed_unit": "kmh",
        "precipitation_unit": "mm",
        "timezone": "auto",
        "forecast_days": 3
    }

    async with httpx.AsyncClient(timeout=20.0) as client:

        response = await client.get(
            WEATHER_API_URL,
            params=params
        )

        response.raise_for_status()

        return response.json()
