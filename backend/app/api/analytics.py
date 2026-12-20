import logging
import math

import httpx

from fastapi import APIRouter, HTTPException, Query

from app.models.requests import (
    ActivityType,
    ComparisonRequest
)

from app.services.environment_service import (
    get_environment_data
)

from app.services.dashboard_service import (
    load_environment,
    get_dashboard_data
)

from app.services.risk_engine import (
    calculate_environmental_risk
)

from app.services.activity_engine import (
    evaluate_all_activities
)

from app.services.recommendation_engine import (
    generate_activity_recommendations
)

from app.services.comparison_engine import (
    compare_locations
)


router = APIRouter(
    prefix="/api/v1",
    tags=["WinterShield Analytics"]
)

logger = logging.getLogger(__name__)


def sanitize_json(value):

    if isinstance(value, dict):

        return {
            key: sanitize_json(item)
            for key, item in value.items()
        }

    if isinstance(value, (list, tuple)):

        return [
            sanitize_json(item)
            for item in value
        ]

    if isinstance(value, float):

        if not math.isfinite(value):
            return None

    return value


def success_response(data):

    return {
        "status": "success",
        "data": sanitize_json(data)
    }


def handle_error(error):

    if isinstance(error, httpx.TimeoutException):

        raise HTTPException(
            status_code=504,
            detail="Environmental data provider timed out."
        )

    if isinstance(error, httpx.HTTPError):

        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve environmental data."
        )

    if isinstance(error, ValueError):

        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    logger.exception("Analytics API error")

    raise HTTPException(
        status_code=500,
        detail="Unable to process the analytics request."
    )


@router.get("/environment/")
async def environment_endpoint(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):

    try:

        data = await get_environment_data(
            latitude,
            longitude
        )

        return success_response(data)

    except Exception as error:

        handle_error(error)


@router.get("/risk/")
async def risk_endpoint(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):

    try:

        data, df, quality, row = await load_environment(
            latitude,
            longitude
        )

        return success_response({
            "location": data["location"],
            "forecast_time": row["time"].isoformat(),
            "risk": calculate_environmental_risk(row),
            "data_quality": quality
        })

    except Exception as error:

        handle_error(error)


@router.get("/activities/")
async def activities_endpoint(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180)
):

    try:

        data, df, quality, row = await load_environment(
            latitude,
            longitude
        )

        return success_response({
            "location": data["location"],
            "forecast_time": row["time"].isoformat(),
            "activities": evaluate_all_activities(row)
        })

    except Exception as error:

        handle_error(error)


@router.get("/recommendations/")
async def recommendations_endpoint(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    activity: ActivityType = "walking",
    forecast_hours: int = Query(48, ge=1, le=72),
    top_n: int = Query(3, ge=1, le=10)
):

    try:

        data, df, quality, row = await load_environment(
            latitude,
            longitude
        )

        result = generate_activity_recommendations(
            df,
            activity=activity,
            timezone=data["location"]["timezone"],
            forecast_hours=forecast_hours,
            top_n=top_n
        )

        return success_response(result)

    except Exception as error:

        handle_error(error)


@router.post("/compare/")
async def comparison_endpoint(
    request: ComparisonRequest
):

    try:

        locations = [
            location.model_dump()
            for location in request.locations
        ]

        result = await compare_locations(
            locations=locations,
            activity=request.activity,
            forecast_hours=request.forecast_hours
        )

        return success_response(result)

    except Exception as error:

        handle_error(error)


@router.get("/dashboard/")
async def dashboard_endpoint(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    activity: ActivityType = "walking",
    forecast_hours: int = Query(48, ge=1, le=72)
):

    try:

        result = await get_dashboard_data(
            latitude=latitude,
            longitude=longitude,
            activity=activity,
            forecast_hours=forecast_hours
        )

        return success_response(result)

    except Exception as error:

        handle_error(error)