import asyncio
import json

from app.services.risk_engine import (
    calculate_environmental_risk
)

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
)


def test_risk_scenarios():

    base = {
        "us_aqi": 25,
        "visibility_km": 15,
        "apparent_temperature": 20,
        "wind_speed_10m": 5,
        "precipitation_probability": 0,
        "relative_humidity_2m": 50
    }

    scenarios = [
        (
            "Favourable conditions",
            {},
            "Low"
        ),
        (
            "Moderate air quality",
            {"us_aqi": 70},
            "Low"
        ),
        (
            "Sensitive group AQI warning",
            {"us_aqi": 125},
            "High"
        ),
        (
            "Unhealthy air quality",
            {"us_aqi": 175},
            "Very High"
        ),
        (
            "Hazardous AQI",
            {"us_aqi": 350},
            "Extreme"
        ),
        (
            "Very poor visibility",
            {"visibility_km": 0.5},
            "Very High"
        ),
        (
            "Extremely poor visibility",
            {"visibility_km": 0.1},
            "Extreme"
        ),
        (
            "Extreme cold",
            {"apparent_temperature": -10},
            "Extreme"
        ),
        (
            "Strong wind",
            {"wind_speed_10m": 65},
            "Extreme"
        ),
        (
            "Missing AQI",
            {"us_aqi": None},
            "Unknown"
        ),
        (
            "Invalid humidity",
            {"relative_humidity_2m": 150},
            "Unknown"
        )
    ]

    print("\n" + "=" * 65)
    print("WINTERSHIELD AI - RISK ENGINE TESTS")
    print("=" * 65)

    for name, changes, expected in scenarios:

        data = {**base, **changes}

        result = calculate_environmental_risk(data)

        assert result["risk_level"] == expected, (
            f"{name} failed: {result}"
        )

        print(
            f"{name:<30} | "
            f"{str(result['risk_score']):>6} | "
            f"{result['risk_level']:<10} | PASS"
        )

    print(f"\nAll {len(scenarios)} scenario tests passed.")


async def test_live_risk():

    data = await get_environment_data(
        latitude=22.29941,
        longitude=73.20812
    )

    df, quality = preprocess_environment_data(data)

    results = [
        calculate_environmental_risk(row)
        for row in df.to_dict(orient="records")
    ]

    df["risk_score"] = [
        result["risk_score"]
        for result in results
    ]

    df["risk_level"] = [
        result["risk_level"]
        for result in results
    ]

    print("\n" + "=" * 65)
    print("LIVE ENVIRONMENTAL RISK - VADODARA")
    print("=" * 65)

    print("\nFIRST HOURLY RISK BREAKDOWN:")

    print(json.dumps(results[0], indent=4))

    print("\nHOURLY RISK FORECAST:")

    print(
        df[
            [
                "time",
                "us_aqi",
                "visibility_km",
                "risk_score",
                "risk_level"
            ]
        ].head(15).to_string(index=False)
    )

    print("\nRISK LEVEL DISTRIBUTION:")

    print(df["risk_level"].value_counts())

    print("\nRISK SCORE STATISTICS:")

    print(df["risk_score"].describe())

    print("\nLive risk engine test completed.")


if __name__ == "__main__":

    test_risk_scenarios()

    asyncio.run(test_live_risk())