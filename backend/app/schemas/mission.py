from pydantic import BaseModel


class MissionResponse(BaseModel):
    mission_type: str
    payload_mass_kg: float
    budget: int
    target_orbit: str

    recommended_vehicle: str
    provider: str
    estimated_cost_usd: int
    reliability: float

    launch_site: str
    country: str
    latitude: float
    longitude: float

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