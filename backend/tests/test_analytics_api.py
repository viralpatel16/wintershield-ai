from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)

PARAMS = {
    "latitude": 22.29941,
    "longitude": 73.20812
}


def test_get_endpoints():

    endpoints = [
        "/api/v1/environment/",
        "/api/v1/risk/",
        "/api/v1/activities/",
        "/api/v1/recommendations/",
        "/api/v1/dashboard/"
    ]

    print("\n" + "=" * 65)
    print("WINTERSHIELD AI - API INTEGRATION TESTS")
    print("=" * 65)

    for endpoint in endpoints:

        response = client.get(
            endpoint,
            params=PARAMS
        )

        assert response.status_code == 200, (
            f"{endpoint}: {response.text}"
        )

        result = response.json()

        assert result["status"] == "success"
        assert "data" in result

        print(f"{endpoint:<35} | 200 | PASS")


def test_comparison_endpoint():

    payload = {
        "locations": [
            {
                "name": "Vadodara",
                "latitude": 22.29941,
                "longitude": 73.20812
            },
            {
                "name": "Delhi",
                "latitude": 28.65195,
                "longitude": 77.23149
            }
        ],
        "activity": "running",
        "forecast_hours": 24
    }

    response = client.post(
        "/api/v1/compare/",
        json=payload
    )

    assert response.status_code == 200, response.text

    result = response.json()

    assert result["status"] == "success"
    assert result["data"]["locations_requested"] == 2
    assert result["data"]["locations_successful"] == 2
    assert result["data"]["common_forecast_hours"] > 0
    assert len(result["data"]["rankings"]) == 2

    print("/api/v1/compare/                    | 200 | PASS")


def test_invalid_requests():

    response = client.get(
        "/api/v1/risk/",
        params={
            "latitude": 999,
            "longitude": 73.20812
        }
    )

    assert response.status_code == 422

    print("Invalid coordinates                 | 422 | PASS")

    response = client.get(
        "/api/v1/recommendations/",
        params={
            **PARAMS,
            "activity": "invalid"
        }
    )

    assert response.status_code == 422

    print("Invalid activity                    | 422 | PASS")

    response = client.get(
        "/api/v1/recommendations/",
        params={
            **PARAMS,
            "forecast_hours": 100
        }
    )

    assert response.status_code == 422

    print("Invalid forecast hours              | 422 | PASS")

    response = client.post(
        "/api/v1/compare/",
        json={
            "locations": [],
            "activity": "walking"
        }
    )

    assert response.status_code == 422

    print("Invalid location count              | 422 | PASS")


if __name__ == "__main__":

    test_get_endpoints()

    test_comparison_endpoint()

    test_invalid_requests()

    print("\nAll 10 API integration checks passed.")