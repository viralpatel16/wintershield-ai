import asyncio
import json

from app.services.activity_engine import (
    ACTIVITY_WEIGHTS,
    calculate_activity_suitability,
    evaluate_all_activities
)

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
)


def test_activity_scenarios():

    base = {
        "us_aqi": 25,
        "visibility_km": 15,
        "apparent_temperature": 20,
        "wind_speed_10m": 5,
        "precipitation_probability": 0,
        "relative_humidity_2m": 50
    }

    print("\n" + "=" * 65)
    print("WINTERSHIELD AI - ACTIVITY ENGINE TESTS")
    print("=" * 65)

    # Verify weights
    for activity, weights in ACTIVITY_WEIGHTS.items():

        assert abs(sum(weights.values()) - 1) < 1e-9

        print(f"{activity.title()} weights | PASS")

    scenarios = [
        (
            "Ideal walking",
            "walking",
            {},
            "Highly Suitable"
        ),
        (
            "Ideal running",
            "running",
            {},
            "Highly Suitable"
        ),
        (
            "Moderate AQI running",
            "running",
            {"us_aqi": 70},
            "Suitable with Caution"
        ),
        (
            "Unhealthy AQI running",
            "running",
            {"us_aqi": 175},
            "Not Recommended"
        ),
        (
            "Hazardous AQI walking",
            "walking",
            {"us_aqi": 350},
            "Not Recommended"
        ),
        (
            "Poor visibility cycling",
            "cycling",
            {"visibility_km": 0.5},
            "Not Recommended"
        ),
        (
            "Poor visibility travel",
            "travel",
            {"visibility_km": 0.5},
            "Not Recommended"
        ),
        (
            "Rain probability cricket",
            "cricket",
            {"precipitation_probability": 90},
            "Less Suitable"
        ),
        (
            "Strong wind cycling",
            "cycling",
            {"wind_speed_10m": 65},
            "Not Recommended"
        ),
        (
            "Extreme cold walking",
            "walking",
            {"apparent_temperature": -10},
            "Not Recommended"
        ),
        (
            "Missing AQI",
            "running",
            {"us_aqi": None},
            "Unknown"
        )
    ]

    for name, activity, changes, expected in scenarios:

        data = {**base, **changes}

        result = calculate_activity_suitability(
            data,
            activity
        )

        assert result["suitability_level"] == expected, (
            f"{name} failed: {result}"
        )

        print(
            f"{name:<30} | "
            f"{str(result['suitability_score']):>6} | "
            f"{result['suitability_level']} | PASS"
        )

    # Unsupported activity test
    try:

        calculate_activity_suitability(
            base,
            "invalid_activity"
        )

    except ValueError:

        print("Unsupported activity | PASS")

    else:

        raise AssertionError(
            "Unsupported activity was accepted."
        )

    print(
        f"\nAll {len(scenarios)} scenario tests passed."
    )


async def test_live_activities():

    data = await get_environment_data(
        latitude=22.29941,
        longitude=73.20812
    )

    df, quality = preprocess_environment_data(data)

    # First available future hourly record
    import pandas as pd

    now = pd.Timestamp.now(
        tz=data["location"]["timezone"]
    ).tz_localize(None)

    future_df = df[df["time"] >= now]

    if future_df.empty:
        raise ValueError(
            "No future hourly forecast available."
        )

    row = future_df.iloc[0].to_dict()

    results = evaluate_all_activities(row)

    print("\n" + "=" * 65)
    print("LIVE ACTIVITY SUITABILITY - VADODARA")
    print("=" * 65)

    print("\nForecast time:", row["time"])

    print("\nACTIVITY RANKING:")

    for result in results:

        print(
            f"{result['activity'].title():<12} | "
            f"{str(result['suitability_score']):>6} | "
            f"{result['suitability_level']}"
        )

    print("\nHIGHEST RANKED ACTIVITY BREAKDOWN:")

    print(json.dumps(results[0], indent=4))

    print("\nLive activity engine test completed.")


if __name__ == "__main__":

    test_activity_scenarios()

    asyncio.run(test_live_activities())