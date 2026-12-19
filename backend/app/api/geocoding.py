
import httpx

from fastapi import APIRouter, HTTPException, Query

from app.services.geocoding_service import (
    search_locations
)


router = APIRouter(
    prefix="/api/v1/locations",
    tags=["Locations"]
)


@router.get("/search")
async def search_city(
    name: str = Query(..., min_length=2, max_length=100),
    count: int = Query(10, ge=1, le=20),
    country_code: str = Query(
        "IN",
        pattern=r"^[A-Za-z]{2}$"
    )
):

    name = name.strip()

    if len(name) < 2:
        raise HTTPException(
            status_code=422,
            detail="Enter at least two characters."
        )

    try:

        locations = await search_locations(
            name=name,
            count=count,
            country_code=country_code
        )

        return {
            "status": "success",
            "source": "Open-Meteo Geocoding",
            "query": name,
            "total_results": len(locations),
            "data": locations
        }

    except httpx.TimeoutException:

        raise HTTPException(
            status_code=504,
            detail="Location search timed out."
        )

    except httpx.HTTPError:

        raise HTTPException(
            status_code=502,
            detail="Unable to fetch location data."
        )
