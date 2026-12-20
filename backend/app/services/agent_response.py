import re


ACTIVITY_ALIASES = {
    "walking": "walking",
    "walk": "walking",
    "running": "running",
    "run": "running",
    "jogging": "running",
    "jog": "running",
    "cycling": "cycling",
    "cycle": "cycling",
    "biking": "cycling",
    "cricket": "cricket",
    "travel": "travel",
    "travelling": "travel",
    "traveling": "travel"
}

ACTIVITY_PATTERN = (
    r"\b(" + "|".join(ACTIVITY_ALIASES) + r")\b"
)

HOUR_PATTERN = (
    r"\s*(?:(?:in|for|over|during|within)\s+)?"
    r"(?:the\s+)?(?:next\s+)?"
    r"(\d+)\s*(?:hours?|hrs?)\b"
)

SCOPE_MESSAGE = (
    "I am the WinterShield AI Assistant. "
    "I can help with environmental conditions, "
    "air quality, outdoor activity planning, "
    "Indian city locations and location comparisons."
)


def valid_city(value):

    value = value.strip(" .?!")

    if value.lower() in {
        "here", "there", "my city", "this city",
        "india", "the morning", "the evening"
    }:
        return None

    if not 1 <= len(value) <= 80:
        return None

    if not re.fullmatch(
        r"[^\W\d_]+(?:[ .'-][^\W\d_]+)*",
        value
    ):
        return None

    return value


def parse_request(message):

    question = " ".join(message.strip().split())
    question = question.rstrip("?!.")

    if re.search(
        r"\b(write|generate|create|solve)\b.*"
        r"\b(code|program|java|python|factorial)\b",
        question,
        re.I
    ):
        return None, SCOPE_MESSAGE

    hours_match = re.search(
        HOUR_PATTERN,
        question,
        re.I
    )

    hours = (
        int(hours_match.group(1))
        if hours_match else 24
    )

    if not 1 <= hours <= 72:
        return None, (
            "Please select a forecast duration "
            "between 1 and 72 hours."
        )

    question = re.sub(
        HOUR_PATTERN,
        " ",
        question,
        flags=re.I
    ).strip()

    activity_match = re.search(
        ACTIVITY_PATTERN,
        question,
        re.I
    )

    activity = (
        ACTIVITY_ALIASES[
            activity_match.group(1).lower()
        ]
        if activity_match else None
    )

    # Location comparison

    if re.search(
        r"\b(compare|versus|vs)\b",
        question,
        re.I
    ):

        if not activity:
            return None, (
                "Which activity would you like "
                "to compare: walking, running, "
                "cycling, cricket or travel?"
            )

        match = re.search(
            r"(?:compare\s+)?(.+?)\s+for\s+"
            + ACTIVITY_PATTERN,
            question,
            re.I
        )

        if not match:
            return None, (
                "Please use a request such as: "
                "Compare Vadodara and Delhi for running "
                "in the next 24 hours."
            )

        city_text = re.sub(
            r"^compare\s+",
            "",
            match.group(1),
            flags=re.I
        )

        cities = re.split(
            r"\s*(?:,|\band\b|\bvs\b|\bversus\b)\s*",
            city_text,
            flags=re.I
        )

        cities = [valid_city(city) for city in cities]

        if (
            not 2 <= len(cities) <= 5
            or any(city is None for city in cities)
        ):
            return None, (
                "Please provide between 2 and 5 "
                "Indian city names."
            )

        if len(set(city.lower() for city in cities)) != len(cities):
            return None, "Please provide different city names."

        return {
            "tool": "compare_city_conditions",
            "arguments": {
                "cities": cities,
                "activity": activity,
                "forecast_hours": hours
            }
        }, None

    # Geographical location search

    if re.search(
        r"\b(coordinates|latitude|longitude|"
        r"geographical location|find location|where is)\b",
        question,
        re.I
    ):

        match = re.search(
            r"(?:\bwhere is\s+|\b(?:of|for|in)\s+)(.+)$",
            question,
            re.I
        )

        city = None

        if match:
            city = valid_city(
                re.sub(
                    r"\s+located$",
                    "",
                    match.group(1),
                    flags=re.I
                )
            )

        if not city:
            return None, "Which Indian city would you like to find?"

        return {
            "tool": "find_location",
            "arguments": {"city": city}
        }, None

    # Activity planning and environmental conditions

    environmental = re.search(
        r"\b(weather|environment|environmental|"
        r"temperature|humidity|aqi|air quality|"
        r"pollution|visibility|forecast|risk|wind|"
        r"pm2\.5|pm10)\b",
        question,
        re.I
    )

    if not activity and not environmental:
        return None, SCOPE_MESSAGE

    if activity and re.search(
        r"\b(today|tomorrow)\b",
        question,
        re.I
    ):
        return None, (
            "I evaluate upcoming forecast hours. "
            "Please specify a duration, for example "
            "the next 12 or 24 hours."
        )

    question = re.sub(
        r"\s+(today|right now|currently)$",
        "",
        question,
        flags=re.I
    )

    match = re.search(
        r"\b(?:in|at)\s+(.+)$",
        question,
        re.I
    )

    if not match and environmental and not activity:
        match = re.search(
            r"\b(?:of|for)\s+(.+)$",
            question,
            re.I
        )

    city = None

    if match:
        city_text = re.split(
            r"\s+for\s+" + ACTIVITY_PATTERN,
            match.group(1),
            maxsplit=1,
            flags=re.I
        )[0]

        city = valid_city(city_text)

    if not city:
        return None, (
            "Please specify an Indian city. "
            "For example, Vadodara or Delhi."
        )

    if activity:
        return {
            "tool": "plan_activity",
            "arguments": {
                "city": city,
                "activity": activity,
                "forecast_hours": hours
            }
        }, None

    return {
        "tool": "get_environment_conditions",
        "arguments": {"city": city}
    }, None


def value(data, key, suffix=""):

    result = data.get(key)

    if result is None or result == "":
        return "Unavailable"

    return f"{result}{suffix}"


def city_name(location):

    return ", ".join(
        str(location[key])
        for key in ["name", "state", "country"]
        if location.get(key)
    )


def format_time(timestamp):

    if not timestamp:
        return "Unavailable"

    return str(timestamp).replace("T", " ")


def format_aqi(aqi):

    if not isinstance(aqi, dict):
        return "Unavailable"

    return (
        f"{value(aqi, 'aqi')} "
        f"({value(aqi, 'category')})"
    )


def add_warnings(lines, warnings):

    warnings = list(dict.fromkeys(
        warning for warning in warnings
        if isinstance(warning, str) and warning
    ))

    if warnings:
        lines.append("\n### Important warnings")

        for warning in warnings:
            lines.append(f"- {warning}")


def add_best_hour(lines, best_hour, timezone):

    if not best_hour:
        lines.append(
            "- No recommended upcoming hour identified."
        )
        return

    lines.extend([
        f"- **Best hour:** "
        f"{format_time(best_hour.get('time'))} ({timezone})",

        f"- **Suitability score:** "
        f"{value(best_hour, 'suitability_score', '/100')}",

        f"- **Category:** "
        f"{value(best_hour, 'suitability_level')}",

        f"- **AQI category:** "
        f"{value(best_hour, 'aqi_category')}",

        f"- **Environmental risk score:** "
        f"{value(best_hour, 'environmental_risk_score', '/100')}",

        f"- **Dominant risk factor:** "
        f"{value(best_hour, 'dominant_risk_factor')}"
    ])

    add_warnings(
        lines,
        best_hour.get("warnings") or []
    )


def format_response(tool_name, data):

    if data.get("status") != "success":
        return (
            "**Environmental data unavailable.**\n\n"
            "Please verify the city name or try again later."
        )

    location = data.get("location") or {}

    lines = []

    if tool_name == "find_location":

        lines.extend([
            f"## {city_name(location)}",

            f"- **Latitude:** "
            f"{value(location, 'latitude')}",

            f"- **Longitude:** "
            f"{value(location, 'longitude')}",

            f"- **Timezone:** "
            f"{value(location, 'timezone')}"
        ])

    elif tool_name == "get_environment_conditions":

        current = data.get("current_conditions") or {}
        forecast = data.get("forecast_snapshot") or {}
        risk = data.get("environmental_risk") or {}
        aqi = current.get("aqi") or {}
        timezone = location.get("timezone") or "Local time"

        lines.extend([
            f"## Environmental conditions: {city_name(location)}",

            "### Current conditions",

            f"- **Temperature:** "
            f"{value(current, 'temperature', ' °C')}",

            f"- **Feels like:** "
            f"{value(current, 'apparent_temperature', ' °C')}",

            f"- **Humidity:** "
            f"{value(current, 'humidity', '%')}",

            f"- **Wind speed:** "
            f"{value(current, 'wind_speed', ' km/h')}",

            f"- **Precipitation:** "
            f"{value(current, 'precipitation', ' mm')}",

            f"- **US AQI:** {format_aqi(aqi)}",

            f"- **PM2.5:** "
            f"{value(current, 'pm2_5', ' µg/m³')}",

            f"- **PM10:** "
            f"{value(current, 'pm10', ' µg/m³')}",

            "\n### Next forecast hour",

            f"- **Time:** "
            f"{format_time(forecast.get('time'))} ({timezone})",

            f"- **Visibility:** "
            f"{value(forecast, 'visibility_km', ' km')}",

            f"- **Forecast US AQI:** "
            f"{format_aqi(forecast.get('aqi'))}",

            f"- **Environmental risk score:** "
            f"{value(risk, 'risk_score', '/100')}",

            f"- **Risk level:** "
            f"{value(risk, 'risk_level')}",

            "\n### Forecast activity rankings"
        ])

        warnings = [
            aqi.get("recommendation")
        ] + list(risk.get("warnings") or [])

        for item in data.get("activity_rankings") or []:

            lines.append(
                f"- **{item['activity'].title()}:** "
                f"{value(item, 'score', '/100')} — "
                f"{value(item, 'level')}"
            )

            warnings.extend(item.get("warnings") or [])

        add_warnings(lines, warnings)

    elif tool_name == "plan_activity":

        stats = data.get("statistics") or {}
        window = data.get("best_time_window")
        timezone = data.get("timezone") or "Local time"

        lines.extend([
            f"## {data['activity'].title()} in "
            f"{city_name(location)}",

            data.get("message", ""),

            "### Activity recommendation",

            f"- **Recommendation type:** "
            f"{value(data, 'recommendation_type')}"
        ])

        add_best_hour(
            lines,
            data.get("best_hour"),
            timezone
        )

        if window:

            lines.extend([
                "\n### Recommended forecast window",

                f"- **Start:** "
                f"{format_time(window.get('start_time'))}",

                f"- **End:** "
                f"{format_time(window.get('end_time'))}",

                f"- **Timezone:** {timezone}",

                f"- **Duration:** "
                f"{value(window, 'duration_hours', ' hours')}",

                "\nThis window does not mean you should "
                "perform the activity continuously."
            ])

        lines.extend([
            "\n### Forecast statistics",

            f"- **Average suitability:** "
            f"{value(stats, 'average_suitability', '/100')}",

            f"- **Highly suitable hours:** "
            f"{value(stats, 'highly_suitable_hours')}",

            f"- **Suitable with caution hours:** "
            f"{value(stats, 'suitable_with_caution_hours')}",

            f"- **Less suitable hours:** "
            f"{value(stats, 'less_suitable_hours')}",

            f"- **Not recommended hours:** "
            f"{value(stats, 'not_recommended_hours')}"
        ])

    elif tool_name == "compare_city_conditions":

        lines.extend([
            f"## Location comparison: "
            f"{data['activity'].title()}",

            f"**Common valid forecast hours:** "
            f"{value(data, 'common_forecast_hours')}",

            data.get("message", "")
        ])

        for item in data.get("rankings") or []:

            lines.extend([
                f"\n### Rank {item['rank']}: "
                f"{item['location']}",

                f"- **Comparison score:** "
                f"{value(item, 'comparison_score', '/100')}",

                f"- **Average suitability:** "
                f"{value(item, 'average_suitability', '/100')}",

                f"- **Recommended hours percentage:** "
                f"{value(item, 'recommended_hours_percentage', '%')}"
            ])

            add_best_hour(
                lines,
                item.get("best_hour"),
                item.get("timezone", "IST")
            )

        failed = data.get("failed_locations") or []

        if failed:
            lines.append(
                f"\n**Locations with unavailable data:** "
                f"{len(failed)}"
            )

        lines.append(
            "\nRecommended hours may include hours "
            "classified as Suitable with Caution. "
            "The percentage is not a safety probability."
        )

    if data.get("disclaimer"):
        lines.append(f"\n*{data['disclaimer']}*")

    return "\n".join(lines)