import asyncio
import json

from strands import tool

from app.services.geocoding_service import search_locations
from app.services.dashboard_service import get_dashboard_data
from app.services.comparison_engine import compare_locations
from app.api.analytics import sanitize_json


async def resolve_city(city):

    locations = await search_locations(
        name=city,
        count=5,
        country_code="IN"
    )

    if not locations:
        raise ValueError(f"Location not found: {city}")

    exact_matches = [
        location for location in locations
        if location["name"].lower() == city.strip().lower()
    ]

    if not exact_matches:
        raise ValueError(
        f"No exact city match found: {city}"
    )

    candidates = exact_matches

    return max(
        candidates,
        key=lambda item: item.get("population") or 0
    )


def execute_tool(coroutine):

    try:
        result = asyncio.run(coroutine)

        return json.dumps(
            sanitize_json(result),
            ensure_ascii=False,
            allow_nan=False
        )

    except Exception as error:

        return json.dumps({
            "status": "error",
            "message": str(error)
        })


@tool
def find_location(city: str) -> str:
    """
    Search for an Indian city and retrieve its coordinates.

    Args:
        city: Name of the Indian city.
    """

    print(f"[AWS STRANDS TOOL] find_location: {city}")

    async def run():

        location = await resolve_city(city)

        return {
            "status": "success",
            "location": location
        }

    return execute_tool(run())


@tool
def get_environment_conditions(city: str) -> str:
    """
    Retrieve current environmental conditions, forecast risk,
    air quality and activity rankings for an Indian city.

    Args:
        city: Name of the Indian city.
    """

    print(
        f"[AWS STRANDS TOOL] "
        f"get_environment_conditions: {city}"
    )

    async def run():

        location = await resolve_city(city)

        data = await get_dashboard_data(
            latitude=location["latitude"],
            longitude=location["longitude"],
            activity="walking",
            forecast_hours=24
        )

        return {
            "status": "success",
            "location": location,
            "metadata": data["metadata"],
            "current_conditions": data["current_conditions"],
            "forecast_snapshot": data["forecast_snapshot"],
            "environmental_risk": data["environmental_risk"],
            "activity_rankings": [
                {
                    "activity": item["activity"],
                    "score": item["suitability_score"],
                    "level": item["suitability_level"],
                    "warnings": item["warnings"]
                }
                for item in data["activity_rankings"]
            ],
            "disclaimer": data["disclaimer"]
        }

    return execute_tool(run())


@tool
def plan_activity(
    city: str,
    activity: str,
    forecast_hours: int = 24
) -> str:
    """
    Find suitable upcoming forecast hours for an activity.

    Args:
        city: Name of the Indian city.
        activity: walking, running, cycling, cricket or travel.
        forecast_hours: Forecast horizon between 1 and 72 hours.
    """

    print(
        f"[AWS STRANDS TOOL] "
        f"plan_activity: {city}, {activity}"
    )

    async def run():

        location = await resolve_city(city)

        data = await get_dashboard_data(
            latitude=location["latitude"],
            longitude=location["longitude"],
            activity=activity,
            forecast_hours=forecast_hours
        )

        result = data["recommendations"]

        return {
            "status": "success",
            "location": location,
            "activity": activity,
            "metadata": data["metadata"],
            "timezone": result["timezone"],
            "recommendation_type": result["recommendation_type"],
            "best_hour": result["best_hour"],
            "best_time_window": result["best_time_window"],
            "recommended_hours": result["recommended_hours"],
            "recommended_windows": result["recommended_windows"],
            "statistics": result["statistics"],
            "message": result["message"],
            "disclaimer": result["disclaimer"]
        }

    return execute_tool(run())


@tool
def compare_city_conditions(
    cities: list[str],
    activity: str,
    forecast_hours: int = 24
) -> str:
    """
    Compare two to five Indian cities for a selected activity.

    Args:
        cities: List of two to five Indian city names.
        activity: walking, running, cycling, cricket or travel.
        forecast_hours: Forecast horizon between 1 and 72 hours.
    """

    print(
        f"[AWS STRANDS TOOL] "
        f"compare_city_conditions: {cities}, {activity}"
    )

    async def run():

        if not 2 <= len(cities) <= 5:
            raise ValueError("Provide between 2 and 5 cities.")

        locations = await asyncio.gather(
            *[resolve_city(city) for city in cities]
        )

        result = await compare_locations(
            locations=locations,
            activity=activity,
            forecast_hours=forecast_hours
        )

        rankings = [
            {
                "rank": item["rank"],
                "location": item["location"]["name"],
                "timezone": item["timezone"],
                "comparison_score": item["comparison_score"],
                "average_suitability": item["average_suitability"],
                "recommended_hours_percentage": (
                    item["recommended_hours_percentage"]
                ),
                "best_hour": item["best_hour"]
            }
            for item in result["rankings"]
        ]

        return {
            "status": "success",
            "activity": activity,
            "common_forecast_hours": result["common_forecast_hours"],
            "rankings": rankings,
            "failed_locations": result["failed_locations"],
            "message": result["message"],
            "disclaimer": result["disclaimer"]
        }

    return execute_tool(run())