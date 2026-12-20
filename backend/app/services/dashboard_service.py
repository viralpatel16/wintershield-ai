import pandas as pd

from app.services.environment_service import (
    get_environment_data
)

from app.utils.data_preprocessing import (
    preprocess_environment_data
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

from app.utils.aqi_classifier import classify_aqi


async def load_environment(latitude, longitude):

    data = await get_environment_data(
        latitude,
        longitude
    )

    df, quality = preprocess_environment_data(data)

    timezone = data["location"]["timezone"]

    now = pd.Timestamp.now(
        tz=timezone
    ).tz_localize(None)

    future_df = df[df["time"] >= now]

    if future_df.empty:
        raise ValueError(
            "No future forecast records available."
        )

    row = future_df.iloc[0].to_dict()

    return data, df, quality, row


async def get_dashboard_data(
    latitude,
    longitude,
    activity="walking",
    forecast_hours=48
):

    data, df, quality, row = await load_environment(
        latitude,
        longitude
    )

    weather = data["weather"]["current"]

    air_quality = data["air_quality"]["current"]

    risk = calculate_environmental_risk(row)

    activities = evaluate_all_activities(row)

    recommendations = generate_activity_recommendations(
        df,
        activity=activity,
        timezone=data["location"]["timezone"],
        forecast_hours=forecast_hours
    )

    return {
        "project": "WinterShield AI",
        "location": data["location"],
        "metadata": data["metadata"],

        "current_conditions": {
            "temperature": weather.get(
                "temperature_2m"
            ),
            "apparent_temperature": weather.get(
                "apparent_temperature"
            ),
            "humidity": weather.get(
                "relative_humidity_2m"
            ),
            "wind_speed": weather.get(
                "wind_speed_10m"
            ),
            "weather_code": weather.get(
                "weather_code"
            ),
            "precipitation": weather.get(
                "precipitation"
            ),
            "aqi": classify_aqi(
                air_quality.get("us_aqi")
            ),
            "pm2_5": air_quality.get("pm2_5"),
            "pm10": air_quality.get("pm10"),
            "weather_time": weather.get("time"),
            "air_quality_time": air_quality.get("time")
        },

        "forecast_snapshot": {
            "time": row["time"].isoformat(),
            "temperature": row["temperature_2m"],
            "apparent_temperature": (
                row["apparent_temperature"]
            ),
            "humidity": row["relative_humidity_2m"],
            "visibility_km": row["visibility_km"],
            "wind_speed": row["wind_speed_10m"],
            "precipitation_probability": (
                row["precipitation_probability"]
            ),
            "aqi": classify_aqi(row["us_aqi"])
        },

        "environmental_risk": risk,

        "activity_rankings": activities,

        "recommendations": recommendations,

        "data_quality": quality,

        "disclaimer": (
            "Forecast-based environmental estimates. "
            "Not a guarantee of activity safety."
        )
    }