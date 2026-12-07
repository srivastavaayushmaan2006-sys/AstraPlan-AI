from fastapi import APIRouter

from app.schemas.orbit import HohmannRequest, OrbitCalculationRequest, PropagationRequest
from app.services.orbital_mechanics_service import EARTH_RADIUS_M, OrbitalMechanicsService

router = APIRouter(prefix="/orbit", tags=["Orbital mechanics"])
service = OrbitalMechanicsService()


def _meta() -> dict[str, object]:
    return {
        "method": "classical two-body Keplerian model",
        "units": {"distance": "km", "velocity": "km/s", "time": "s", "energy": "MJ/kg"},
        "assumptions": ["spherical Earth", "point-mass gravity", "impulsive maneuvers", "no atmosphere or perturbations"],
        "warnings": ["educational simulation; not flight-dynamics or launch-operations guidance"],
    }


@router.post("/calculate")
def calculate_orbit(request: OrbitCalculationRequest) -> dict[str, object]:
    axis_m = (EARTH_RADIUS_M + request.altitude_km * 1000) / (1 - request.eccentricity)
    altitudes = service.orbital_altitudes(axis_m, request.eccentricity)
    return {"data": {"circular_velocity_km_s": service.circular_velocity(request.altitude_km), "escape_velocity_km_s": service.escape_velocity(request.altitude_km), "orbital_period_s": service.orbital_period(axis_m / 1000), "semi_major_axis_km": axis_m / 1000, "eccentricity": request.eccentricity, "periapsis_altitude_km": altitudes["periapsis_altitude_m"] / 1000, "apoapsis_altitude_km": altitudes["apoapsis_altitude_m"] / 1000, "inclination_deg": request.inclination_deg}, "metadata": _meta()}


@router.post("/propagate")
def propagate_orbit(request: PropagationRequest) -> dict[str, object]:
    return {"data": service.propagate_circular(request.altitude_km * 1000, request.initial_true_anomaly_deg, request.elapsed_s, request.inclination_deg), "metadata": _meta()}


@router.post("/hohmann")
def hohmann_transfer(request: HohmannRequest) -> dict[str, object]:
    return {"data": service.hohmann_transfer(request.initial_altitude_km, request.target_altitude_km).as_dict(), "metadata": _meta()}
