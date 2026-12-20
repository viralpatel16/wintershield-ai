import asyncio
import json

from app.services.environment_service import get_environment_data


async def main():

    data = await get_environment_data(
        latitude=22.29941,
        longitude=73.20812
    )

    summary = {
        "location": data["location"],
        "metadata": data["metadata"],
        "current_weather": data["weather"]["current"],
        "current_air_quality": data["air_quality"]["current"],
        "weather_hourly_records": len(
            data["weather"]["hourly"].get("time", [])
        ),
        "air_quality_hourly_records": len(
            data["air_quality"]["hourly"].get("time", [])
        )
    }

    print(json.dumps(summary, indent=4))


if __name__ == "__main__":
    asyncio.run(main())