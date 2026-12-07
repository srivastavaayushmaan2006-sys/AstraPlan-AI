from pydantic import BaseModel


class ScoreBreakdown(BaseModel):
    payload: float
    orbit: float
    reliability: float
    cost: float
    reusability: float


class MissionAlternative(BaseModel):
    vehicle: str
    provider: str
    country: str
    score: float
    reliability: float
    launch_cost_usd: int
    payload_capacity_kg: float
    payload_margin_kg: float
    payload_utilization: float
    reusable: str
    reasons: list[str]
    warnings: list[str]


class MissionResponse(BaseModel):
    mission_type: str
    payload_mass_kg: float
    budget: int
    target_orbit: str

    recommended_vehicle: str
    provider: str
    country: str
    vehicle_score: float
    estimated_cost_usd: int
    reliability: float
    payload_capacity_kg: float
    payload_margin_kg: float
    payload_utilization: float
    reusable: str

    recommendation_reasons: list[str]
    recommendation_warnings: list[str]
    score_breakdown: ScoreBreakdown
    alternatives: list[MissionAlternative]

    launch_site: str
    latitude: float
    longitude: float
    launch_site_country: str

    # Weather
    weather: str
    launch_allowed: bool

    # Scoring
    mission_score: int
    budget_score: int
    reliability_score: int
    weather_score: int

    status: str


class ErrorResponse(BaseModel):
    status: str
    errors: list[str]
