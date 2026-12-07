from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict, Field

DataT = TypeVar("DataT")


class FiniteModel(BaseModel):
    model_config = ConfigDict(allow_inf_nan=False)


class OrbitCalculationRequest(FiniteModel):
    altitude_km: float = Field(ge=0, le=100_000)
    eccentricity: float = Field(default=0, ge=0, lt=1)
    inclination_deg: float = Field(default=0, ge=-360, le=360)


class PropagationRequest(FiniteModel):
    altitude_km: float = Field(ge=0, le=100_000)
    eccentricity: float = Field(default=0, ge=0, lt=1)
    initial_true_anomaly_deg: float = Field(default=0, ge=-360, le=360)
    elapsed_s: float = Field(ge=0, le=31_536_000)
    inclination_deg: float = Field(default=0, ge=-360, le=360)


class HohmannRequest(FiniteModel):
    initial_altitude_km: float = Field(ge=0, le=100_000)
    target_altitude_km: float = Field(ge=0, le=100_000)


class OrbitalMetadata(BaseModel):
    method: str
    units: dict[str, str]
    assumptions: list[str]
    warnings: list[str]


class OrbitalResponse(BaseModel, Generic[DataT]):
    data: DataT
    metadata: OrbitalMetadata


class OrbitCalculationData(FiniteModel):
    altitude_km: float
    radius_km: float
    semi_major_axis_km: float
    eccentricity: float
    inclination_deg: float
    periapsis_altitude_km: float
    apoapsis_altitude_km: float
    velocity_km_s: float
    circular_velocity_km_s: float
    escape_velocity_km_s: float
    orbital_period_s: float
    orbital_period_min: float
    specific_orbital_energy_km2_s2: float


class PropagationData(FiniteModel):
    radius_m: float
    radius_km: float
    period_s: float
    period_min: float
    true_anomaly_deg: float
    eccentric_anomaly_deg: float
    position_km: tuple[float, float, float]
    velocity_km_s: float
    specific_orbital_energy_km2_s2: float
    inclination_deg: float


class HohmannTransferData(FiniteModel):
    initial_altitude_km: float
    target_altitude_km: float
    transfer_semi_major_axis_km: float
    delta_v_1_km_s: float
    delta_v_2_km_s: float
    total_delta_v_km_s: float
    transfer_time_s: float
    # Deprecated aliases retained for existing clients.
    first_delta_v_km_s: float
    second_delta_v_km_s: float
