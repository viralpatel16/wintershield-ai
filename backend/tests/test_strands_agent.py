from strands import Agent, tool
from strands.models.ollama import OllamaModel


@tool
def get_environment_data(city: str) -> dict:
    """Return sample environmental conditions for a city.

    Args:
        city: Name of the city.
    """
    print(f"\n[TOOL EXECUTED] City: {city}")

    return {
        "city": city,
        "temperature": 18,
        "temperature_unit": "Celsius",
        "us_aqi": 85,
        "visibility_km": 8,
        "humidity_percent": 65,
        "data_type": "sample_test_data"
    }


def main():
    model = OllamaModel(
        host="http://localhost:11434",
        model_id="qwen3:1.7b"
    )

    agent = Agent(
        model=model,
        tools=[get_environment_data],
        system_prompt=(
            "You are WinterShield AI, an outdoor activity "
            "planning assistant. Always use the available "
            "environment data tool before answering. "
            "Do not invent environmental values. "
            "Clearly identify sample data and avoid "
            "guaranteeing safety."
        )
    )

    print("\n" + "=" * 50)
    print("WINTERSHIELD AI - AWS STRANDS AGENT")
    print("=" * 50)

    result = agent(
        "Use get_environment_data for Vadodara. "
        "Report the temperature, AQI and visibility. "
        "Give a short outdoor walking recommendation."
    )

    print("\n" + "=" * 50)
    print("FINAL AGENT RESPONSE")
    print("=" * 50)
    print(result)


if __name__ == "__main__":
    main()