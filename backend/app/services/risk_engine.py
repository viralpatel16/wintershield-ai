import math

from app.utils.aqi_classifier import classify_aqi


RISK_WEIGHTS = {
    "air_quality": 0.35,
    "visibility": 0.25,
    "temperature": 0.15,
    "wind": 0.10,
    "precipitation": 0.10,
    "humidity": 0.05
}


def valid_number(value):

    if value is None or isinstance(value, bool):
        return False

    try:
        return math.isfinite(float(value))
    except (TypeError, ValueError, OverflowError):
        return False


def clamp(value, minimum=0, maximum=100):

    return max(minimum, min(maximum, value))


def calculate_aqi_risk(aqi):

    result = classify_aqi(aqi)

    if not result["valid"]:
        return None

    scores = {
        0: 0,
        1: 25,
        2: 50,
        3: 75,
        4: 90,
        5: 100
    }

    return scores[result["severity"]]


def calculate_visibility_risk(visibility_km):

    if visibility_km >= 10:
        return 0
    elif visibility_km >= 5:
        return 20
    elif visibility_km >= 2:
        return 40
    elif visibility_km >= 1:
        return 60
    elif visibility_km >= 0.2:
        return 80
    else:
        return 100


def calculate_temperature_risk(temperature):

    if 15 <= temperature <= 25:
        return 0
    elif 10 <= temperature < 15:
        return 20
    elif 5 <= temperature < 10:
        return 40
    elif 0 <= temperature < 5:
        return 60
    elif -5 <= temperature < 0:
        return 80
    elif temperature < -5:
        return 100
    elif temperature <= 30:
        return 20
    elif temperature <= 35:
        return 40
    elif temperature <= 40:
        return 70
    else:
        return 100


def calculate_wind_risk(wind_speed):

    if wind_speed < 10:
        return 0
    elif wind_speed < 20:
        return 20
    elif wind_speed < 30:
        return 40
    elif wind_speed < 40:
        return 60
    elif wind_speed < 60:
        return 80
    else:
        return 100


def calculate_precipitation_risk(probability):

    return clamp(probability)


def calculate_humidity_risk(humidity):

    if 40 <= humidity <= 70:
        return 0
    elif 30 <= humidity < 40:
        return 20
    elif 70 < humidity <= 85:
        return 25
    elif humidity > 85:
        return 50
    else:
        return 40


def classify_risk(score):

    if score < 20:
        return "Low", "#22C55E"

    elif score < 40:
        return "Moderate", "#EAB308"

    elif score < 60:
        return "High", "#F97316"

    elif score < 80:
        return "Very High", "#EF4444"

    else:
        return "Extreme", "#A855F7"


def calculate_environmental_risk(data: dict):

    required_fields = [
        "us_aqi",
        "visibility_km",
        "apparent_temperature",
        "wind_speed_10m",
        "precipitation_probability",
        "relative_humidity_2m"
    ]

    invalid_fields = [
        field for field in required_fields
        if not valid_number(data.get(field))
    ]

    if invalid_fields:

        return {
            "valid": False,
            "risk_score": None,
            "risk_level": "Unknown",
            "color": "#64748B",
            "invalid_fields": invalid_fields,
            "message": "Insufficient environmental data."
        }

    aqi = float(data["us_aqi"])
    visibility = float(data["visibility_km"])
    temperature = float(data["apparent_temperature"])
    wind = float(data["wind_speed_10m"])
    precipitation = float(data["precipitation_probability"])
    humidity = float(data["relative_humidity_2m"])

    # Validate physical ranges
    invalid_ranges = []

    if aqi < 0:
        invalid_ranges.append("us_aqi")

    if visibility < 0:
        invalid_ranges.append("visibility_km")

    if not -120 <= temperature <= 100:
        invalid_ranges.append("apparent_temperature")

    if wind < 0:
        invalid_ranges.append("wind_speed_10m")

    if not 0 <= precipitation <= 100:
        invalid_ranges.append("precipitation_probability")

    if not 0 <= humidity <= 100:
        invalid_ranges.append("relative_humidity_2m")

    if invalid_ranges:

        return {
            "valid": False,
            "risk_score": None,
            "risk_level": "Unknown",
            "color": "#64748B",
            "invalid_fields": invalid_ranges,
            "message": "Invalid environmental values."
        }

    factor_scores = {
        "air_quality": calculate_aqi_risk(aqi),
        "visibility": calculate_visibility_risk(visibility),
        "temperature": calculate_temperature_risk(temperature),
        "wind": calculate_wind_risk(wind),
        "precipitation": calculate_precipitation_risk(
            precipitation
        ),
        "humidity": calculate_humidity_risk(humidity)
    }

    contributions = {
        factor: round(
            score * RISK_WEIGHTS[factor], 2
        )
        for factor, score in factor_scores.items()
    }

    weighted_score = round(
        sum(contributions.values()), 2
    )

    final_score = weighted_score

    warnings = []

    # Critical risk overrides

    if aqi >= 301:

        final_score = max(final_score, 90)

        warnings.append("Hazardous air quality")

    elif aqi >= 201:

        final_score = max(final_score, 75)

        warnings.append("Very unhealthy air quality")

    elif aqi >= 151:

        final_score = max(final_score, 60)

        warnings.append("Unhealthy air quality")

    elif aqi >= 101:

        final_score = max(final_score, 40)

        warnings.append(
            "Unhealthy air quality for sensitive groups"
        )

    if visibility < 0.2:

        final_score = max(final_score, 90)

        warnings.append("Extremely poor visibility")

    elif visibility < 1:

        final_score = max(final_score, 70)

        warnings.append("Very poor visibility")

    if wind >= 60:

        final_score = max(final_score, 80)

        warnings.append("Strong wind conditions")

    if temperature <= -5 or temperature > 40:

        final_score = max(final_score, 80)

        warnings.append("Extreme apparent temperature")

    final_score = round(clamp(final_score), 2)

    risk_level, color = classify_risk(final_score)

    dominant_factor = max(
        contributions,
        key=contributions.get
    )

    return {
        "valid": True,
        "risk_score": final_score,
        "weighted_score": weighted_score,
        "risk_level": risk_level,
        "color": color,
        "factor_scores": factor_scores,
        "weighted_contributions": contributions,
        "dominant_weighted_factor": dominant_factor,
        "override_applied": final_score > weighted_score,
        "warnings": warnings,
        "method": "Heuristic Weighted Risk Model v1.0"
    }