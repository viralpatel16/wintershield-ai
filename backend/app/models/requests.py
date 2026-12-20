from typing import Literal

from pydantic import BaseModel, Field


ActivityType = Literal[
    "walking",
    "running",
    "cycling",
    "cricket",
    "travel"
]


class LocationInput(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=100
    )

    state: str | None = None

    country: str | None = None

    latitude: float = Field(
        ge=-90,
        le=90
    )

    longitude: float = Field(
        ge=-180,
        le=180
    )


class ComparisonRequest(BaseModel):

    locations: list[LocationInput] = Field(
        min_length=2,
        max_length=5
    )

    activity: ActivityType = "walking"

    forecast_hours: int = Field(
        default=24,
        ge=1,
        le=72
    )

class AgentChatRequest(BaseModel):

    message: str = Field(
        min_length=1,
        max_length=1000
    )