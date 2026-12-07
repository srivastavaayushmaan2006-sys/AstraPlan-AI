import json
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


def _reject_numeric_strings(value: Any, fields: set[str]) -> Any:
    if isinstance(value, dict):
        invalid = sorted(name for name in fields if isinstance(value.get(name), (str, bool)))
        if invalid:
            raise ValueError(f"numeric fields must be JSON numbers: {', '.join(invalid)}")
    return value


class ReportOrbitalMetrics(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    reference_altitude_km: float = Field(ge=0, le=100_000)
    eccentricity: float = Field(default=0, ge=0, lt=1)
    inclination_deg: float = Field(default=0, ge=-360, le=360)

    @model_validator(mode="before")
    @classmethod
    def reject_numeric_strings(cls, value: Any) -> Any:
        return _reject_numeric_strings(value, {"reference_altitude_km", "eccentricity", "inclination_deg"})


class ReportScoreBreakdown(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    payload: float = Field(ge=0, le=100)
    orbit: float = Field(ge=0, le=100)
    reliability: float = Field(ge=0, le=100)
    cost: float = Field(ge=0, le=100)
    reusability: float = Field(ge=0, le=100)

    @model_validator(mode="before")
    @classmethod
    def reject_numeric_strings(cls, value: Any) -> Any:
        return _reject_numeric_strings(value, {"payload", "orbit", "reliability", "cost", "reusability"})


class ReportAlternative(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    vehicle: str = Field(min_length=1, max_length=160)
    provider: str = Field(min_length=1, max_length=160)
    country: str = Field(min_length=1, max_length=120)
    score: float = Field(ge=0, le=105)
    reliability: float = Field(ge=0, le=1)
    launch_cost_usd: float = Field(ge=0, le=10**15)
    payload_capacity_kg: float = Field(ge=0, le=1_000_000)
    payload_margin_kg: float = Field(ge=-1_000_000, le=1_000_000)
    payload_utilization: float = Field(ge=0, le=1)
    reusable: str = Field(min_length=1, max_length=40)
    reasons: list[str] = Field(default_factory=list, max_length=20)
    warnings: list[str] = Field(default_factory=list, max_length=20)

    @model_validator(mode="before")
    @classmethod
    def reject_numeric_strings(cls, value: Any) -> Any:
        return _reject_numeric_strings(value, {"score", "reliability", "launch_cost_usd", "payload_capacity_kg", "payload_margin_kg", "payload_utilization"})

    @field_validator("reasons", "warnings")
    @classmethod
    def validate_text_lists(cls, values: list[str]) -> list[str]:
        if any(not value.strip() or len(value) > 500 for value in values):
            raise ValueError("entries must be non-empty strings of at most 500 characters")
        return values


class ReportRequest(BaseModel):
    """Bounded input contract for educational PDF reports."""

    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    mission_type: str = Field(min_length=1, max_length=120)
    target_orbit: str = Field(min_length=1, max_length=120)
    recommended_vehicle: str = Field(min_length=1, max_length=160)

    payload_mass_kg: float | None = Field(default=None, ge=0, le=1_000_000)
    budget: float | None = Field(default=None, ge=0, le=10**15)
    provider: str | None = Field(default=None, max_length=160)
    country: str | None = Field(default=None, max_length=120)
    vehicle_score: float | None = Field(default=None, ge=0, le=105)
    estimated_cost_usd: float | None = Field(default=None, ge=0, le=10**15)
    reliability: float | None = Field(default=None, ge=0, le=1)
    payload_capacity_kg: float | None = Field(default=None, ge=0, le=1_000_000)
    payload_margin_kg: float | None = Field(default=None, ge=-1_000_000, le=1_000_000)
    payload_utilization: float | None = Field(default=None, ge=0, le=1)
    reusable: str | None = Field(default=None, max_length=40)
    launch_site_country: str | None = Field(default=None, max_length=120)
    launch_site: str | None = Field(default=None, max_length=200)
    weather: str | None = Field(default=None, max_length=500)
    launch_allowed: bool | None = None
    mission_score: float | None = Field(default=None, ge=0, le=100)
    budget_score: float | None = Field(default=None, ge=0, le=100)
    reliability_score: float | None = Field(default=None, ge=0, le=100)
    weather_score: float | None = Field(default=None, ge=0, le=100)
    target_altitude_km: float | None = Field(default=None, ge=0, le=100_000)
    eccentricity: float | None = Field(default=None, ge=0, lt=1)
    inclination_deg: float | None = Field(default=None, ge=-360, le=360)
    orbital_metrics: ReportOrbitalMetrics | None = None

    recommendation_reasons: list[str] = Field(default_factory=list, max_length=20)
    recommendation_warnings: list[str] = Field(default_factory=list, max_length=20)
    score_breakdown: ReportScoreBreakdown | None = None
    alternatives: list[ReportAlternative] = Field(default_factory=list, max_length=20)

    archive_id: str | None = Field(default=None, max_length=160)
    created_at: str | None = Field(default=None, max_length=80)

    @field_validator("mission_type", "target_orbit", "recommended_vehicle", "provider", "country", "launch_site", "weather", "archive_id", "created_at")
    @classmethod
    def reject_blank_strings(cls, value: str | None) -> str | None:
        if value is not None and not value.strip():
            raise ValueError("must not be blank")
        return value

    @field_validator("recommendation_reasons", "recommendation_warnings")
    @classmethod
    def validate_reason_lengths(cls, values: list[str]) -> list[str]:
        if any(not value.strip() or len(value) > 500 for value in values):
            raise ValueError("entries must be non-empty strings of at most 500 characters")
        return values

    @model_validator(mode="before")
    @classmethod
    def reject_string_numbers(cls, value: Any) -> Any:
        if not isinstance(value, dict):
            return value
        numeric_fields = {
            "payload_mass_kg", "budget", "estimated_cost_usd", "reliability",
            "vehicle_score", "mission_score", "budget_score", "reliability_score", "weather_score",
            "payload_capacity_kg", "payload_margin_kg", "payload_utilization",
            "target_altitude_km", "eccentricity", "inclination_deg",
        }
        invalid = [name for name in numeric_fields if isinstance(value.get(name), (str, bool))]
        if invalid:
            raise ValueError(f"numeric fields must be JSON numbers: {', '.join(sorted(invalid))}")
        return value

    @model_validator(mode="after")
    def enforce_serialized_size(self) -> "ReportRequest":
        if len(json.dumps(self.model_dump(mode="json"), separators=(",", ":"))) > 200_000:
            raise ValueError("report input exceeds the 200 KB limit")
        return self
