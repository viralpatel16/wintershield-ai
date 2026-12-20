import asyncio
import json

from app.utils.aqi_classifier import classify_aqi

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
)


def test_boundary_values():

    test_cases = [
        (0, "Good"),
        (25, "Good"),
        (50, "Good"),
        (51, "Moderate"),
        (70, "Moderate"),
        (100, "Moderate"),
        (101, "Unhealthy for Sensitive Groups"),
        (150, "Unhealthy for Sensitive Groups"),
        (151, "Unhealthy"),
        (200, "Unhealthy"),
        (201, "Very Unhealthy"),
        (300, "Very Unhealthy"),
        (301, "Hazardous"),
        (500, "Hazardous"),
        (None, "Unknown"),
        (-10, "Unknown"),
        (float("nan"), "Unknown"),
        (float("inf"), "Unknown"),
        ("invalid", "Unknown"),
        (True, "Unknown")
    ]

    print("\n" + "=" * 60)
    print("AQI CLASSIFICATION - BOUNDARY TESTS")
    print("=" * 60)

    for value, expected in test_cases:

        result = classify_aqi(value)

        assert result["category"] == expected, (
            f"Failed for AQI {value}: {result}"
        )

        print(
            f"AQI {str(value):>8} | "
            f"{result['category']:<32} | PASS"
        )

    print(
        f"\nAll {len(test_cases)} boundary tests passed."
    )


async def test_live_data():

    data = await get_environment_data(
        latitude=22.29941,
        longitude=73.20812
    )

    current_aqi = data["air_quality"]["current"].get(
        "us_aqi"
    )

    result = classify_aqi(current_aqi)

    print("\n" + "=" * 60)
    print("LIVE AQI CLASSIFICATION - VADODARA")
    print("=" * 60)

    print(json.dumps(result, indent=4))

    df, quality = preprocess_environment_data(data)

    df["aqi_category"] = df["us_aqi"].apply(
        lambda value: classify_aqi(value)["category"]
    )

    df["aqi_severity"] = df["us_aqi"].apply(
        lambda value: classify_aqi(value)["severity"]
    )

    print("\nHOURLY AQI CLASSIFICATION:")

    print(
        df[
            [
                "time",
                "us_aqi",
                "aqi_category",
                "aqi_severity"
            ]
        ].head(10).to_string(index=False)
    )

    print("\nAQI CATEGORY DISTRIBUTION:")

    print(df["aqi_category"].value_counts())

    print("\nLive AQI classification completed.")


if __name__ == "__main__":

    test_boundary_values()

    asyncio.run(test_live_data())