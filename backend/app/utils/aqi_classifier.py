import math


AQI_CATEGORIES = [
    {
        "maximum": 50,
        "category": "Good",
        "severity": 0,
        "color": "#00E400",
        "recommendation": (
            "Air quality is satisfactory for most people."
        )
    },
    {
        "maximum": 100,
        "category": "Moderate",
        "severity": 1,
        "color": "#FFFF00",
        "recommendation": (
            "Unusually sensitive people should consider "
            "reducing prolonged or heavy outdoor exertion."
        )
    },
    {
        "maximum": 150,
        "category": "Unhealthy for Sensitive Groups",
        "severity": 2,
        "color": "#FF7E00",
        "recommendation": (
            "Sensitive groups should reduce prolonged "
            "or heavy outdoor exertion."
        )
    },
    {
        "maximum": 200,
        "category": "Unhealthy",
        "severity": 3,
        "color": "#FF0000",
        "recommendation": (
            "Reduce prolonged or heavy outdoor exertion. "
            "Sensitive groups should avoid it."
        )
    },
    {
        "maximum": 300,
        "category": "Very Unhealthy",
        "severity": 4,
        "color": "#8F3F97",
        "recommendation": (
            "Avoid prolonged or heavy outdoor exertion. "
            "Sensitive groups should avoid outdoor "
            "physical activity."
        )
    },
    {
        "maximum": float("inf"),
        "category": "Hazardous",
        "severity": 5,
        "color": "#7E0023",
        "recommendation": (
            "Avoid outdoor physical activity."
        )
    }
]


def classify_aqi(aqi) -> dict:

    unknown_result = {
        "aqi": None,
        "standard": "US AQI",
        "category": "Unknown",
        "severity": None,
        "color": "#64748B",
        "recommendation": (
            "Air quality data is unavailable or invalid."
        ),
        "valid": False
    }

    if aqi is None or isinstance(aqi, bool):
        return unknown_result

    try:
        value = float(aqi)

    except (TypeError, ValueError, OverflowError):
        return unknown_result

    if not math.isfinite(value) or value < 0:
        return unknown_result

    # Convert to whole-number AQI
    value = math.floor(value + 0.5)

    for item in AQI_CATEGORIES:

        if value <= item["maximum"]:

            return {
                "aqi": value,
                "standard": "US AQI",
                "category": item["category"],
                "severity": item["severity"],
                "color": item["color"],
                "recommendation": item["recommendation"],
                "valid": True
            }

    return unknown_result