import asyncio
import json

from app.services.comparison_engine import (
    COMPARISON_WEIGHTS,
    calculate_comparison_score,
    compare_locations
)


def test_comparison_scoring():

    print("\n" + "=" * 65)
    print("LOCATION COMPARISON - SCORING TESTS")
    print("=" * 65)

    assert abs(
        sum(COMPARISON_WEIGHTS.values()) - 1
    ) < 1e-9

    print("Comparison weights | PASS")

    scenarios = [
        ("Perfect conditions", 100, 100, 100, 100),
        ("Unfavourable conditions", 0, 0, 0, 0),
        ("Mixed conditions", 80, 90, 75, 82),
        ("Moderate conditions", 60, 80, 50, 64),
        ("No recommended hours", 30, 50, 0, 30)
    ]

    for name, avg, maximum, percentage, expected in scenarios:

        score = calculate_comparison_score(
            avg,
            maximum,
            percentage
        )

        assert score == expected, (
            f"{name} failed: {score}"
        )

        print(
            f"{name:<30} | {score:>6} | PASS"
        )

    print("\nAll 5 scoring tests passed.")


async def test_live_comparison():

    locations = [
        {
            "name": "Vadodara",
            "state": "Gujarat",
            "latitude": 22.29941,
            "longitude": 73.20812
        },
        {
            "name": "Ahmedabad",
            "state": "Gujarat",
            "latitude": 23.0225,
            "longitude": 72.5714
        },
        {
            "name": "Delhi",
            "state": "Delhi",
            "latitude": 28.65195,
            "longitude": 77.23149
        }
    ]

    result = await compare_locations(
        locations=locations,
        activity="running",
        forecast_hours=24
    )

    print("\n" + "=" * 65)
    print("LIVE LOCATION COMPARISON - RUNNING")
    print("=" * 65)

    print("\nLocations requested:",
          result["locations_requested"])

    print("Successful locations:",
          result["locations_successful"])

    print("Failed locations:",
          result["locations_failed"])

    print("Common forecast hours:",
          result["common_forecast_hours"])

    print("\nLOCATION RANKING:")

    for item in result["rankings"]:

        print(
            f"Rank {item['rank']} | "
            f"{item['location']['name']:<12} | "
            f"Score: {item['comparison_score']:>6} | "
            f"Avg: {item['average_suitability']:>6} | "
            f"Recommended: "
            f"{item['recommended_hours_percentage']}%"
        )

    print("\nBEST LOCATION:")

    print(json.dumps(
        result["best_location"],
        indent=4
    ))

    print("\nFAILED LOCATIONS:")

    print(json.dumps(
        result["failed_locations"],
        indent=4
    ))

    print("\nFINAL MESSAGE:")

    print(result["message"])

    if result["rankings"]:

        scores = [
            item["comparison_score"]
            for item in result["rankings"]
        ]

        assert scores == sorted(
            scores,
            reverse=True
        )

        print("\nRanking order validation | PASS")

    print("\nLive location comparison completed.")


if __name__ == "__main__":

    test_comparison_scoring()

    asyncio.run(test_live_comparison())