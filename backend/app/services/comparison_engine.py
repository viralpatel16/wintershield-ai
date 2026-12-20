import asyncio

import pandas as pd

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
)

from app.services.activity_engine import (
    ACTIVITY_WEIGHTS
)

from app.services.recommendation_engine import (
    generate_activity_recommendations
)

from app.utils.aqi_classifier import classify_aqi


COMPARISON_WEIGHTS = {
    "average_suitability": 0.50,
    "maximum_suitability": 0.30,
    "recommended_hours": 0.20
}


def calculate_comparison_score(
    average_score,
    maximum_score,
    recommended_percentage
):

    return round(
        average_score * 0.50
        + maximum_score * 0.30
        + recommended_percentage * 0.20,
        2
    )


async def fetch_location_forecast(
    location,
    activity,
    forecast_hours,
    now
):

    try:

        data = await get_environment_data(
            latitude=location["latitude"],
            longitude=location["longitude"]
        )

        df, quality = preprocess_environment_data(data)

        timezone = data["location"]["timezone"]

        result = generate_activity_recommendations(
            df,
            activity=activity,
            timezone=timezone,
            forecast_hours=forecast_hours,
            top_n=3,
            now=now
        )

        current_weather = data["weather"]["current"]

        current_air = data["air_quality"]["current"]

        return {
            "location": location,
            "valid": True,
            "timezone": timezone,
            "metadata": data["metadata"],
            "current_conditions": {
                "temperature": current_weather.get(
                    "temperature_2m"
                ),
                "apparent_temperature": (
                    current_weather.get(
                        "apparent_temperature"
                    )
                ),
                "humidity": current_weather.get(
                    "relative_humidity_2m"
                ),
                "wind_speed": current_weather.get(
                    "wind_speed_10m"
                ),
                "aqi": classify_aqi(
                    current_air.get("us_aqi")
                ),
                "weather_time": current_weather.get(
                    "time"
                ),
                "air_quality_time": current_air.get(
                    "time"
                )
            },
            "data_quality": quality,
            "recommendations": result
        }

    except Exception as error:

        return {
            "location": location,
            "valid": False,
            "error": str(error)
        }


async def compare_locations(
    locations: list,
    activity: str,
    forecast_hours: int = 24
):

    activity = activity.strip().lower()

    if activity not in ACTIVITY_WEIGHTS:
        raise ValueError(
            f"Unsupported activity: {activity}"
        )

    if not 2 <= len(locations) <= 5:
        raise ValueError(
            "Provide between 2 and 5 locations."
        )

    if not 1 <= forecast_hours <= 72:
        raise ValueError(
            "Forecast hours must be between 1 and 72."
        )

    now = pd.Timestamp.now(tz="UTC")

    results = await asyncio.gather(
        *[
            fetch_location_forecast(
                location,
                activity,
                forecast_hours,
                now
            )
            for location in locations
        ]
    )

    successful = [
        item for item in results
        if item["valid"]
    ]

    failed = [
        item for item in results
        if not item["valid"]
    ]

    # Convert local forecast timestamps to UTC
    # for fair cross-location comparisons.

    hourly_maps = []

    for item in successful:

        records = {}

        for record in item[
            "recommendations"
        ]["hourly_forecast"]:

            if not record["valid"]:
                continue

            if record["suitability_score"] is None:
                continue

            timestamp = pd.Timestamp(
                record["time"]
            ).tz_localize(
                item["timezone"],
                ambiguous="NaT",
                nonexistent="NaT"
            )

            if pd.isna(timestamp):
                continue

            utc_time = timestamp.tz_convert("UTC")

            records[utc_time] = record

        hourly_maps.append(records)

    # Compare only common valid forecast hours.

    common_times = set()

    if len(hourly_maps) >= 2:

        common_times = set.intersection(
            *[set(records) for records in hourly_maps]
        )

    rankings = []

    if common_times:

        for item, records in zip(
            successful,
            hourly_maps
        ):

            comparable_records = [
                records[timestamp]
                for timestamp in sorted(common_times)
            ]

            scores = [
                record["suitability_score"]
                for record in comparable_records
            ]

            average_score = round(
                sum(scores) / len(scores),
                2
            )

            maximum_score = max(scores)

            recommended_count = sum(
                score >= 60 for score in scores
            )

            recommended_percentage = round(
                recommended_count / len(scores) * 100,
                2
            )

            comparison_score = (
                calculate_comparison_score(
                    average_score,
                    maximum_score,
                    recommended_percentage
                )
            )

            best_hour = max(
                comparable_records,
                key=lambda record: (
                    record["suitability_score"]
                )
            )

            if best_hour["suitability_score"] < 60:
                best_hour = None

            rankings.append({
                "location": item["location"],
                "timezone": item["timezone"],
                "comparison_score": comparison_score,
                "average_suitability": average_score,
                "maximum_suitability": maximum_score,
                "minimum_suitability": min(scores),
                "recommended_hours": recommended_count,
                "recommended_hours_percentage": (
                    recommended_percentage
                ),
                "compared_hours": len(scores),
                "best_hour": best_hour,
                "current_conditions": (
                    item["current_conditions"]
                ),
                "data_quality": item["data_quality"]
            })

    rankings.sort(
        key=lambda item: (
            -item["comparison_score"],
            -item["average_suitability"],
            item["location"]["name"]
        )
    )

    for index, item in enumerate(rankings):

        item["rank"] = index + 1

    best_location = None

    if rankings and rankings[0]["recommended_hours"] > 0:

        best_location = rankings[0]

    if best_location:

        message = (
            f"{best_location['location']['name']} "
            f"has the highest relative suitability "
            f"for {activity} among the compared locations."
        )

    elif rankings:

        message = (
            "None of the compared locations has "
            "sufficiently suitable forecast hours."
        )

    else:

        message = (
            "Insufficient common forecast data "
            "for a reliable location comparison."
        )

    return {
        "activity": activity,
        "generated_at": now.isoformat(),
        "forecast_hours_requested": forecast_hours,
        "locations_requested": len(locations),
        "locations_successful": len(successful),
        "locations_failed": len(failed),
        "common_forecast_hours": len(common_times),
        "comparison_weights": COMPARISON_WEIGHTS,
        "best_location": best_location,
        "rankings": rankings,
        "failed_locations": failed,
        "message": message,
        "disclaimer": (
            "Location rankings are relative environmental "
            "estimates based on forecast data and heuristic "
            "scores. They do not guarantee activity safety."
        )
    }