
import httpx

AIR_QUALITY_API_URL = (
    "https://air-quality-api.open-meteo.com/v1/air-quality"
)


async def get_air_quality_data(
    latitude: float,
    longitude: float
):

    variables = [
        "us_aqi",
        "pm2_5",
        "pm10",
        "carbon_monoxide",
        "nitrogen_dioxide",
        "sulphur_dioxide",
        "ozone",
        "dust"
    ]

    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": ",".join(variables),
        "hourly": ",".join(variables),
        "timezone": "auto",
        "forecast_days": 3
    }

    async with httpx.AsyncClient(timeout=20.0) as client:

        response = await client.get(
            AIR_QUALITY_API_URL,
            params=params
        )

        response.raise_for_status()

        return response.json()
