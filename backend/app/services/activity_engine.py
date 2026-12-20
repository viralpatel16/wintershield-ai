from app.services.risk_engine import (
    calculate_environmental_risk
)

from app.utils.aqi_classifier import classify_aqi


ACTIVITY_WEIGHTS = {
    "walking": {
        "air_quality": 0.40,
        "visibility": 0.15,
        "temperature": 0.20,
        "wind": 0.05,
        "precipitation": 0.10,
        "humidity": 0.10
    },
    "running": {
        "air_quality": 0.50,
        "visibility": 0.10,
        "temperature": 0.20,
        "wind": 0.05,
        "precipitation": 0.05,
        "humidity": 0.10
    },
    "cycling": {
        "air_quality": 0.35,
        "visibility": 0.30,
        "temperature": 0.10,
        "wind": 0.15,
        "precipitation": 0.05,
        "humidity": 0.05
    },
    "cricket": {
        "air_quality": 0.30,
        "visibility": 0.20,
        "temperature": 0.15,
        "wind": 0.10,
        "precipitation": 0.20,
        "humidity": 0.05
    },
    "travel": {
        "air_quality": 0.15,
        "visibility": 0.45,
        "temperature": 0.05,
        "wind": 0.15,
        "precipitation": 0.15,
        "humidity": 0.05
    }
}


OUTDOOR_ACTIVITIES = {
    "walking",
    "running",
    "cycling",
    "cricket"
}


def classify_suitability(score):

    if score >= 80:
        return "Highly Suitable", "#22C55E"

    elif score >= 60:
        return "Suitable with Caution", "#EAB308"

    elif score >= 40:
        return "Less Suitable", "#F97316"

    else:
        return "Not Recommended", "#EF4444"


def calculate_activity_suitability(
    data: dict,
    activity: str
):

    activity = activity.strip().lower()

    if activity not in ACTIVITY_WEIGHTS:
        raise ValueError(
            f"Unsupported activity: {activity}"
        )

    environmental_risk = (
        calculate_environmental_risk(data)
    )

    if not environmental_risk["valid"]:

        return {
            "activity": activity,
            "valid": False,
            "suitability_score": None,
            "suitability_level": "Unknown",
            "color": "#64748B",
            "warnings": [
                "Insufficient or invalid environmental data."
            ],
            "recommendation": (
                "Unable to assess activity suitability."
            )
        }

    factor_scores = environmental_risk["factor_scores"]

    weights = ACTIVITY_WEIGHTS[activity]

    contributions = {
        factor: round(
            factor_scores[factor] * weight, 2
        )
        for factor, weight in weights.items()
    }

    activity_risk = round(
        sum(contributions.values()), 2
    )

    base_score = round(
        100 - activity_risk, 2
    )

    score = base_score

    warnings = list(
        environmental_risk["warnings"]
    )

    aqi_result = classify_aqi(data["us_aqi"])

    aqi = aqi_result["aqi"]

    visibility = float(data["visibility_km"])

    temperature = float(
        data["apparent_temperature"]
    )

    wind = float(data["wind_speed_10m"])

    rain_probability = float(
        data["precipitation_probability"]
    )

    # Air quality restrictions
    if activity in OUTDOOR_ACTIVITIES:

        if aqi >= 201:
            score = min(score, 15)

        elif aqi >= 151:
            score = min(score, 35)

        elif aqi >= 101:

            if activity in {"running", "cycling"}:
                score = min(score, 45)
            else:
                score = min(score, 59)

        elif aqi >= 51:

            if activity in {"running", "cycling"}:
                score = min(score, 79)

            warnings.append(
                aqi_result["recommendation"]
            )

    # Visibility restrictions
    if visibility < 0.2:

        score = min(score, 15)

        warnings.append(
            "Extremely poor visibility."
        )

    elif visibility < 1:

        if activity in {"cycling", "travel"}:
            score = min(score, 25)
        else:
            score = min(score, 39)

        warnings.append(
            "Very poor visibility."
        )

    elif visibility < 2:

        if activity in {"cycling", "travel"}:

            score = min(score, 55)

            warnings.append(
                "Reduced visibility affects movement."
            )

    # Extreme temperature restrictions
    if temperature <= -5 or temperature > 40:

        if activity in OUTDOOR_ACTIVITIES:

            score = min(score, 20)

            warnings.append(
                "Extreme apparent temperature."
            )

    # Strong wind restrictions
    if wind >= 60:

        score = min(score, 20)

        warnings.append(
            "Strong wind conditions."
        )

    elif wind >= 40:

        if activity in {"cycling", "cricket"}:

            score = min(score, 39)

            warnings.append(
                "Strong wind may affect this activity."
            )

    # Precipitation restrictions
    if rain_probability >= 80:

        if activity in {"cricket", "cycling"}:

            score = min(score, 45)

            warnings.append(
                "High probability of precipitation."
            )

    # Preserve critical environmental risk restrictions
    general_risk = environmental_risk["risk_score"]

    if general_risk >= 80:

        score = min(score, 25)

    elif general_risk >= 60:

        score = min(score, 39)

    elif general_risk >= 40:

        score = min(score, 59)

    score = round(
        max(0, min(100, score)), 2
    )

    level, color = classify_suitability(score)

    recommendations = {
        "Highly Suitable": (
            "Environmental conditions appear relatively "
            "favourable. Check local conditions before "
            "starting."
        ),
        "Suitable with Caution": (
            "Consider shorter or less intense activity "
            "and follow the environmental advisories."
        ),
        "Less Suitable": (
            "Consider an alternative time or an indoor "
            "activity where appropriate."
        ),
        "Not Recommended": (
            "Consider postponing this activity due to "
            "unfavourable environmental conditions."
        )
    }

    dominant_factor = max(
        contributions,
        key=contributions.get
    )

    if contributions[dominant_factor] == 0:
        dominant_factor = None

    return {
        "activity": activity,
        "valid": True,
        "suitability_score": score,
        "base_suitability_score": base_score,
        "suitability_level": level,
        "color": color,
        "environmental_risk_score": general_risk,
        "environmental_risk_level": (
            environmental_risk["risk_level"]
        ),
        "aqi_category": aqi_result["category"],
        "activity_weights": weights,
        "risk_contributions": contributions,
        "dominant_risk_factor": dominant_factor,
        "restriction_applied": score < base_score,
        "warnings": list(dict.fromkeys(warnings)),
        "recommendation": recommendations[level],
        "method": "Activity Suitability Model v1.0"
    }


def evaluate_all_activities(data: dict):

    results = [
        calculate_activity_suitability(
            data,
            activity
        )
        for activity in ACTIVITY_WEIGHTS
    ]

    return sorted(
        results,
        key=lambda item: (
            item["suitability_score"]
            if item["suitability_score"] is not None
            else -1
        ),
        reverse=True
    )