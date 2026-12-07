from pydantic import BaseModel, Field


class OrbitCalculationRequest(BaseModel):
    altitude_km: float = Field(ge=0, le=100_000)
    eccentricity: float = Field(default=0, ge=0, lt=1)
    inclination_deg: float = Field(default=0, ge=-360, le=360)


class PropagationRequest(BaseModel):
    altitude_km: float = Field(ge=0, le=100_000)
    initial_true_anomaly_deg: float = Field(default=0, ge=-360, le=360)
    elapsed_s: float = Field(ge=0, le=31_536_000)
    inclination_deg: float = Field(default=0, ge=-360, le=360)


class HohmannRequest(BaseModel):
    initial_altitude_km: float = Field(ge=0, le=100_000)
    target_altitude_km: float = Field(ge=0, le=100_000)
