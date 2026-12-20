import asyncio
import logging

from fastapi import APIRouter, HTTPException

from app.models.requests import AgentChatRequest
from app.services.agent_service import ask_agent


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/v1/agent",
    tags=["AWS Strands AI Agent"]
)

agent_lock = asyncio.Lock()


@router.get("/info")
async def agent_info():

    return {
        "status": "success",
        "data": {
            "name": "WinterShield AI Assistant",
            "framework": "AWS Strands Agents SDK",
            "model_provider": "Ollama",
            "execution": "Local",
            "capabilities": [
                "Location search",
                "Environmental conditions",
                "Activity planning",
                "Location comparison"
            ],
            "supported_activities": [
                "walking",
                "running",
                "cycling",
                "cricket",
                "travel"
            ]
        }
    }


@router.post("/chat")
async def chat_with_agent(request: AgentChatRequest):

    message = request.message.strip()

    if not message:
        raise HTTPException(
            status_code=422,
            detail="Message cannot be empty."
        )

    try:

        async with agent_lock:

            result = await asyncio.to_thread(
                ask_agent,
                message
            )

        return {
            "status": "success",
            "data": result
        }

    except Exception:

        logger.exception("AWS Strands agent execution failed")

        raise HTTPException(
            status_code=503,
            detail=(
                "AI assistant is temporarily unavailable. "
                "Ensure Ollama is running and try again."
            )
        )