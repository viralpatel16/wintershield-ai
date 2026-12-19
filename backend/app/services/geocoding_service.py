
import httpx

GEOCODING_API_URL = (
    "https://geocoding-api.open-meteo.com/v1/search"
)


async def search_locations(
    name: str,
    count: int = 10,
    country_code: str = "IN"
):

    params = {
        "name": name.strip(),
        "count": count,
        "language": "en",
        "format": "json",
        "countryCode": country_code.upper()
    }

    async with httpx.AsyncClient(timeout=20.0) as client:

        response = await client.get(
            GEOCODING_API_URL,
            params=params
        )

        response.raise_for_status()

        data = response.json()

    locations = []

    for item in data.get("results", []):

        locations.append({
            "id": item.get("id"),
            "name": item.get("name"),
            "latitude": item.get("latitude"),
            "longitude": item.get("longitude"),
            "state": item.get("admin1"),
            "district": item.get("admin2"),
            "country": item.get("country"),
            "country_code": item.get("country_code"),
            "timezone": item.get("timezone"),
            "population": item.get("population"),
            "elevation": item.get("elevation")
        })

    return locations
