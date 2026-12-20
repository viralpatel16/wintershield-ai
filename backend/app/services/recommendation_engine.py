from datetime import timedelta

import pandas as pd

from app.services.activity_engine import (
    ACTIVITY_WEIGHTS,
    calculate_activity_suitability
)


def build_time_windows(records, minimum_score=80):

    windows = []
    current_window = []

    def finalize_window(items):

        if not items:
            return

        scores = [
            item["suitability_score"]
            for item in items
        ]

        best_hour = max(
            items,
            key=lambda item: item["suitability_score"]
        )

        windows.append({
            "start_time": items[0]["time"],
            "end_time": (
                pd.Timestamp(items[-1]["time"])
                + timedelta(hours=1)
            ).isoformat(),
            "duration_hours": len(items),
            "average_suitability": round(
                sum(scores) / len(scores), 2
            ),
            "minimum_suitability": min(scores),
            "maximum_suitability": max(scores),
            "best_hour": best_hour["time"],
            "dominant_risk_factor": (
                best_hour["dominant_risk_factor"]
            )
        })

    for record in records:

        score = record["suitability_score"]

        eligible = (
            record["valid"]
            and score is not None
            and score >= minimum_score
        )

        if not eligible:

            finalize_window(current_window)
            current_window = []

            continue

        if current_window:

            previous_time = pd.Timestamp(
                current_window[-1]["time"]
            )

            current_time = pd.Timestamp(
                record["time"]
            )

            if current_time - previous_time != timedelta(hours=1):

                finalize_window(current_window)
                current_window = []

        current_window.append(record)

    finalize_window(current_window)

    return sorted(
        windows,
        key=lambda item: (
            -item["average_suitability"],
            -item["duration_hours"],
            item["start_time"]
        )
    )


def generate_activity_recommendations(
    df: pd.DataFrame,
    activity: str,
    timezone: str = "Asia/Kolkata",
    forecast_hours: int = 48,
    top_n: int = 3,
    now=None
):

    activity = activity.strip().lower()

    if activity not in ACTIVITY_WEIGHTS:
        raise ValueError(
            f"Unsupported activity: {activity}"
        )

    if not 1 <= forecast_hours <= 72:
        raise ValueError(
            "Forecast hours must be between 1 and 72."
        )

    if not 1 <= top_n <= 10:
        raise ValueError(
            "top_n must be between 1 and 10."
        )

    if now is None:

        now = pd.Timestamp.now(tz=timezone)

    else:

        now = pd.Timestamp(now)

        if now.tzinfo is None:
            now = now.tz_localize(timezone)
        else:
            now = now.tz_convert(timezone)

    now = now.tz_localize(None)

    end_time = now + timedelta(
        hours=forecast_hours
    )

    forecast_df = df.copy()

    forecast_df["time"] = pd.to_datetime(
        forecast_df["time"],
        errors="coerce"
    )

    forecast_df = (
        forecast_df
        .dropna(subset=["time"])
        .drop_duplicates(subset=["time"])
        .sort_values("time")
    )

    future_df = forecast_df[
        (forecast_df["time"] >= now)
        & (
            forecast_df["time"] + timedelta(hours=1)
            <= end_time
        )
    ]

    hourly_results = []

    for row in future_df.to_dict(orient="records"):

        result = calculate_activity_suitability(
            row,
            activity
        )

        hourly_results.append({
            "time": row["time"].isoformat(),
            "valid": result["valid"],
            "suitability_score": (
                result["suitability_score"]
            ),
            "suitability_level": (
                result["suitability_level"]
            ),
            "environmental_risk_score": (
                result.get("environmental_risk_score")
            ),
            "aqi_category": result.get(
                "aqi_category"
            ),
            "dominant_risk_factor": result.get(
                "dominant_risk_factor"
            ),
            "warnings": result["warnings"],
            "recommendation": result["recommendation"]
        })

    valid_records = [
        record for record in hourly_results
        if record["valid"]
        and record["suitability_score"] is not None
    ]

    ranked_hours = sorted(
        valid_records,
        key=lambda item: (
            -item["suitability_score"],
            item["time"]
        )
    )

    recommended_hours = [
        record for record in ranked_hours
        if record["suitability_score"] >= 60
    ]

    unfavourable_hours = [
        record for record in valid_records
        if record["suitability_score"] < 40
    ]

    preferred_windows = build_time_windows(
        hourly_results,
        minimum_score=80
    )

    caution_windows = build_time_windows(
        hourly_results,
        minimum_score=60
    )

    if preferred_windows:

        selected_windows = preferred_windows

        recommendation_type = "Preferred"

    elif caution_windows:

        selected_windows = caution_windows

        recommendation_type = "Caution"

    else:

        selected_windows = []

        recommendation_type = "Unavailable"

    scores = [
        record["suitability_score"]
        for record in valid_records
    ]

    best_hour = (
        recommended_hours[0]
        if recommended_hours else None
    )

    if best_hour:

        message = (
            "Upcoming time windows with relatively "
            "favourable environmental conditions "
            "were identified."
        )

    elif valid_records:

        message = (
            "No sufficiently suitable upcoming "
            "time window was identified."
        )

    else:

        message = (
            "Insufficient future environmental "
            "data for recommendations."
        )

    return {
        "activity": activity,
        "timezone": timezone,
        "generated_at": now.isoformat(),
        "forecast_hours_requested": forecast_hours,
        "forecast_records_available": len(hourly_results),
        "valid_records": len(valid_records),
        "invalid_records": (
            len(hourly_results) - len(valid_records)
        ),
        "recommendation_type": recommendation_type,
        "best_hour": best_hour,
        "best_time_window": (
            selected_windows[0]
            if selected_windows else None
        ),
        "recommended_hours": recommended_hours[:top_n],
        "recommended_windows": selected_windows[:top_n],
        "unfavourable_hours": unfavourable_hours,
        "statistics": {
            "average_suitability": round(
                sum(scores) / len(scores), 2
            ) if scores else None,
            "maximum_suitability": (
                max(scores) if scores else None
            ),
            "minimum_suitability": (
                min(scores) if scores else None
            ),
            "highly_suitable_hours": sum(
                score >= 80 for score in scores
            ),
            "suitable_with_caution_hours": sum(
                60 <= score < 80 for score in scores
            ),
            "less_suitable_hours": sum(
                40 <= score < 60 for score in scores
            ),
            "not_recommended_hours": sum(
                score < 40 for score in scores
            )
        },
        "hourly_forecast": hourly_results,
        "message": message,
        "disclaimer": (
            "Recommendations are based on forecast "
            "data and heuristic environmental scores. "
            "They do not guarantee activity safety."
        )
    }