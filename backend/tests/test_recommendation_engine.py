import asyncio
import json

import pandas as pd

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
)

from app.services.recommendation_engine import (
    build_time_windows,
    generate_activity_recommendations
)


def test_time_windows():

    print("\n" + "=" * 65)
    print("TIME WINDOW DETECTION TESTS")
    print("=" * 65)

    scores = [90, 85, 35, 95, 90, 88, None, 75]

    records = []

    for index, score in enumerate(scores):

        time = (
            pd.Timestamp("2026-12-20 06:00")
            + pd.Timedelta(hours=index)
        )

        records.append({
            "time": time.isoformat(),
            "valid": score is not None,
            "suitability_score": score,
            "dominant_risk_factor": "air_quality"
        })

    windows = build_time_windows(
        records,
        minimum_score=80
    )

    assert len(windows) == 2

    print("Consecutive window detection | PASS")

    assert windows[0]["duration_hours"] == 3

    print("Best window ranking | PASS")

    assert windows[0]["average_suitability"] == 91

    print("Average suitability calculation | PASS")

    assert windows[0]["start_time"] == (
        "2026-12-20T09:00:00"
    )

    assert windows[0]["end_time"] == (
        "2026-12-20T12:00:00"
    )

    print("Window start and end timestamps | PASS")

    assert build_time_windows(
        records,
        minimum_score=100
    ) == []

    print("No suitable window handling | PASS")

    gap_records = [records[0], records[3]]

    assert len(
        build_time_windows(gap_records, 80)
    ) == 2

    print("Missing timestamp gap handling | PASS")

    print("\nAll 6 time window tests passed.")


def test_recommendation_scenarios():

    print("\n" + "=" * 65)
    print("RECOMMENDATION SCENARIO TESTS")
    print("=" * 65)

    base = {
        "us_aqi": 25,
        "visibility_km": 15,
        "apparent_temperature": 20,
        "wind_speed_10m": 5,
        "precipitation_probability": 0,
        "relative_humidity_2m": 50
    }

    df = pd.DataFrame([
        {
            **base,
            "time": pd.Timestamp(
                "2026-12-20 06:00"
            ) + pd.Timedelta(hours=i)
        }
        for i in range(8)
    ])

    result = generate_activity_recommendations(
        df,
        activity="walking",
        now="2026-12-20 08:30",
        forecast_hours=4
    )

    assert result["forecast_records_available"] == 3

    assert result["best_hour"]["time"] == (
        "2026-12-20T09:00:00"
    )

    print("Past hours and horizon filtering | PASS")

    assert result["recommendation_type"] == "Preferred"

    print("Preferred recommendation | PASS")

    moderate_df = df.copy()
    moderate_df["us_aqi"] = 70

    result = generate_activity_recommendations(
        moderate_df,
        activity="running",
        now="2026-12-20 06:00"
    )

    assert result["recommendation_type"] == "Caution"

    print("Caution fallback recommendation | PASS")

    hazardous_df = df.copy()
    hazardous_df["us_aqi"] = 350

    result = generate_activity_recommendations(
        hazardous_df,
        activity="running",
        now="2026-12-20 06:00"
    )

    assert result["best_hour"] is None
    assert result["best_time_window"] is None

    print("Hazardous conditions rejection | PASS")

    missing_df = df.copy()
    missing_df["us_aqi"] = None

    result = generate_activity_recommendations(
        missing_df,
        activity="walking",
        now="2026-12-20 06:00"
    )

    assert result["valid_records"] == 0
    assert result["best_hour"] is None

    print("Missing environmental data | PASS")

    result = generate_activity_recommendations(
        df,
        activity="walking",
        now="2026-12-25 06:00"
    )

    assert result["forecast_records_available"] == 0

    print("No future forecast handling | PASS")

    print("\nAll 6 recommendation tests passed.")


async def test_live_recommendations():

    data = await get_environment_data(
        latitude=22.29941,
        longitude=73.20812
    )

    df, quality = preprocess_environment_data(data)

    print("\n" + "=" * 65)
    print("LIVE ACTIVITY RECOMMENDATIONS - VADODARA")
    print("=" * 65)

    for activity in [
        "walking",
        "running",
        "cycling",
        "cricket",
        "travel"
    ]:

        result = generate_activity_recommendations(
            df,
            activity=activity,
            timezone=data["location"]["timezone"],
            forecast_hours=48,
            top_n=3
        )

        print("\n" + "-" * 65)
        print("ACTIVITY:", activity.upper())
        print("-" * 65)

        summary = {
            "forecast_records": (
                result["forecast_records_available"]
            ),
            "recommendation_type": (
                result["recommendation_type"]
            ),
            "best_hour": result["best_hour"],
            "best_time_window": (
                result["best_time_window"]
            ),
            "recommended_windows": (
                result["recommended_windows"]
            ),
            "statistics": result["statistics"]
        }

        print(json.dumps(summary, indent=4))

    print("\nLive recommendation engine test completed.")


if __name__ == "__main__":

    test_time_windows()

    test_recommendation_scenarios()

    asyncio.run(test_live_recommendations())