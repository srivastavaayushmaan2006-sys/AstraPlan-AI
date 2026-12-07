from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


MissionType = Literal[
    "Earth Observation", "Communication", "Navigation", "Science",
    "ISS Cargo", "Crew", "Technology Demonstration", "Weather",
    "Military", "Deep Space",
]
TargetOrbit = Literal["LEO", "SSO", "MEO", "GEO", "Polar", "GTO"]


class MissionRequest(BaseModel):
    """Validated input for the mission-planning endpoint."""

    model_config = ConfigDict(allow_inf_nan=False)

    mission_type: MissionType
    payload_mass: float = Field(gt=0, le=1_000_000)
    budget: int = Field(gt=0, le=10**15)

    @model_validator(mode="before")
    @classmethod
    def reject_non_json_numbers(cls, value: Any) -> Any:
        if not isinstance(value, dict):
            return value
        invalid = [
            name for name in ("payload_mass", "budget")
            if isinstance(value.get(name), (str, bool))
        ]
        if invalid:
            raise ValueError(f"numeric fields must be JSON numbers: {', '.join(invalid)}")
        return value


class FiniteModel(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)


class ScoreBreakdown(FiniteModel):
    payload: float = Field(ge=0, le=100)
    orbit: float = Field(ge=0, le=100)
    reliability: float = Field(ge=0, le=100)
    cost: float = Field(ge=0, le=100)
    reusability: float = Field(ge=0, le=100)


class MissionAlternative(FiniteModel):
    vehicle: str = Field(min_length=1, max_length=160)
    provider: str = Field(min_length=1, max_length=160)
    country: str = Field(min_length=1, max_length=120)
    score: float = Field(ge=0, le=105)
    reliability: float = Field(ge=0, le=1)
    launch_cost_usd: int = Field(ge=0, le=10**15)
    payload_capacity_kg: float = Field(ge=0, le=1_000_000)
    payload_margin_kg: float = Field(ge=0, le=1_000_000)
    payload_utilization: float = Field(ge=0, le=1)
    reusable: str = Field(min_length=1, max_length=40)
    reasons: list[str] = Field(max_length=20)
    warnings: list[str] = Field(max_length=20)


class MissionResponse(FiniteModel):
    mission_type: MissionType
    payload_mass_kg: float = Field(gt=0, le=1_000_000)
    budget: int = Field(gt=0, le=10**15)
    target_orbit: TargetOrbit

    recommended_vehicle: str = Field(min_length=1, max_length=160)
    provider: str = Field(min_length=1, max_length=160)
    country: str = Field(min_length=1, max_length=120)
    vehicle_score: float = Field(ge=0, le=105)
    estimated_cost_usd: int = Field(ge=0, le=10**15)
    reliability: float = Field(ge=0, le=1)
    payload_capacity_kg: float = Field(ge=0, le=1_000_000)
    payload_margin_kg: float = Field(ge=0, le=1_000_000)
    payload_utilization: float = Field(ge=0, le=1)
    reusable: str = Field(min_length=1, max_length=40)

    recommendation_reasons: list[str] = Field(max_length=20)
    recommendation_warnings: list[str] = Field(max_length=20)
    score_breakdown: ScoreBreakdown
    alternatives: list[MissionAlternative] = Field(max_length=20)

    launch_site: str = Field(min_length=1, max_length=200)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    launch_site_country: str = Field(min_length=1, max_length=120)
    weather: str = Field(min_length=1, max_length=500)
    launch_allowed: bool

    mission_score: int = Field(ge=0, le=100)
    budget_score: int = Field(ge=0, le=100)
    reliability_score: int = Field(ge=0, le=100)
    weather_score: int = Field(ge=0, le=100)
    status: str = Field(min_length=1, max_length=200)


class ErrorResponse(BaseModel):
    status: str
    errors: list[str]


class MissionRecord(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)

    id: str
    created_at: str
    mission: MissionResponse
