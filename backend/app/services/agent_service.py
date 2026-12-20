import os
import json
import logging
from threading import Lock

from strands import Agent, tool
from strands.models.ollama import OllamaModel

from app.services.agent_tools import (
    find_location,
    get_environment_conditions,
    plan_activity,
    compare_city_conditions
)

from app.services.agent_response import (
    parse_request,
    format_response
)


logger = logging.getLogger(__name__)


AVAILABLE_TOOLS = {
    "find_location": find_location,
    "get_environment_conditions": get_environment_conditions,
    "plan_activity": plan_activity,
    "compare_city_conditions": compare_city_conditions
}


SYSTEM_PROMPT = """
You are the WinterShield AI environmental agent.

The application has already validated the user request.

Call the fetch_verified_data tool exactly once.

Never invent environmental values or change the
validated location, activity or forecast duration.

After the tool finishes, acknowledge completion
briefly and stop.
"""


def create_agent(agent_tools):

    model = OllamaModel(
        host=os.getenv(
            "OLLAMA_HOST",
            "http://localhost:11434"
        ),
        model_id=os.getenv(
            "OLLAMA_MODEL",
            "qwen3:1.7b"
        )
    )

    return Agent(
        model=model,
        system_prompt=SYSTEM_PROMPT,
        tools=agent_tools,
        callback_handler=None
    )


def ask_agent(message: str):

    message = message.strip()

    if not message:
        raise ValueError("Message cannot be empty.")

    route, clarification = parse_request(message)

    response = {
        "project": "WinterShield AI",
        "framework": "AWS Strands Agents SDK",
        "model": os.getenv(
            "OLLAMA_MODEL",
            "qwen3:1.7b"
        ),
        "execution": "Local Ollama",
        "question": message,
        "answer": "",
        "disclaimer": (
            "Forecast-based environmental decision support "
            "using heuristic models. Not a guarantee "
            "of activity safety."
        )
    }

    # Reject unrelated or incomplete requests.

    if clarification:

        response["answer"] = clarification
        response["execution"] = "Local input guardrails"

        return response

    tool_name = route["tool"]
    arguments = route["arguments"]

    captured = {}
    capture_lock = Lock()

    @tool
    def fetch_verified_data() -> str:
        """
        Execute the validated environmental request
        using the WinterShield analytics tools.
        """

        with capture_lock:

            if "payload" not in captured:

                selected_tool = AVAILABLE_TOOLS[tool_name]

                raw_result = selected_tool(
                    **arguments
                )

                captured["payload"] = json.loads(
                    raw_result
                )

        return "Verified environmental tool execution completed."

    agent = create_agent(
        [fetch_verified_data]
    )

    execution = "Local Ollama via AWS Strands"

    try:

        agent(
            "Execute the validated "
            f"{tool_name} request using "
            "fetch_verified_data. Call the tool now."
        )

    except Exception:

        logger.warning(
            "Agent invocation failed; checking tool result",
            exc_info=True
        )

    # Deterministic fallback if the model did not call the tool.

    if "payload" not in captured:

        agent.tool.fetch_verified_data()

        execution = "AWS Strands direct tool fallback"

    if "payload" not in captured:
        raise RuntimeError(
            "No verified tool result was obtained."
        )

    response["execution"] = execution

    response["answer"] = format_response(
        tool_name,
        captured["payload"]
    )

    response["tool_used"] = tool_name

    return response