from fastapi import APIRouter

from app.schemas.orbit import HohmannRequest, HohmannTransferData, OrbitCalculationData, OrbitCalculationRequest, OrbitalResponse, PropagationData, PropagationRequest
from app.services.orbital_mechanics_service import EARTH_RADIUS_M, OrbitalMechanicsService

router = APIRouter(prefix="/orbit", tags=["Orbital mechanics"])
service = OrbitalMechanicsService()


def _meta() -> dict[str, object]:
    return {"method": "classical two-body Keplerian model", "units": {"distance": "km", "velocity": "km/s", "time": "s", "energy": "km^2/s^2"}, "assumptions": ["spherical Earth", "point-mass gravity", "impulsive maneuvers", "no atmosphere or perturbations"], "warnings": ["idealized two-body Keplerian propagation; not flight-dynamics or launch-operations guidance"]}


@router.post("/calculate", response_model=OrbitalResponse[OrbitCalculationData])
def calculate_orbit(request: OrbitCalculationRequest) -> OrbitalResponse[OrbitCalculationData]:
    periapsis_m = EARTH_RADIUS_M + request.altitude_km * 1000
    axis_m = periapsis_m / (1 - request.eccentricity)
    altitudes = service.orbital_altitudes(axis_m, request.eccentricity)
    period_s = service.orbital_period(axis_m / 1000)
    return {"data": {"altitude_km": request.altitude_km, "radius_km": periapsis_m / 1000, "semi_major_axis_km": axis_m / 1000, "eccentricity": request.eccentricity, "inclination_deg": request.inclination_deg, "periapsis_altitude_km": altitudes["periapsis_altitude_m"] / 1000, "apoapsis_altitude_km": altitudes["apoapsis_altitude_m"] / 1000, "velocity_km_s": service.vis_viva_velocity(periapsis_m / 1000, axis_m / 1000), "circular_velocity_km_s": service.circular_velocity(request.altitude_km), "escape_velocity_km_s": service.escape_velocity(request.altitude_km), "orbital_period_s": period_s, "orbital_period_min": period_s / 60, "specific_orbital_energy_km2_s2": service.specific_orbital_energy(axis_m / 1000)}, "metadata": _meta()}


@router.post("/propagate", response_model=OrbitalResponse[PropagationData])
def propagate_orbit(request: PropagationRequest) -> OrbitalResponse[PropagationData]:
    return {"data": service.propagate(request.altitude_km * 1000, request.eccentricity, request.initial_true_anomaly_deg, request.elapsed_s, request.inclination_deg), "metadata": _meta()}


@router.post("/hohmann", response_model=OrbitalResponse[HohmannTransferData])
def hohmann_transfer(request: HohmannRequest) -> OrbitalResponse[HohmannTransferData]:
    return {"data": service.hohmann_transfer(request.initial_altitude_km, request.target_altitude_km).as_dict(), "metadata": _meta()}
