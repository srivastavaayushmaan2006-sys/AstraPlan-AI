"""Transparent, educational two-body orbital mechanics.

The implementation uses SI units internally: metres, seconds, and metres per
second. Compatibility helpers retain the existing project convention of km,
km/s, and seconds for callers that already use the service. The model assumes a
spherical Earth, a point-mass gravitational field, and impulsive maneuvers; it
does not model drag, J2 perturbations, thrust arcs, ephemerides, or launch safety.
"""

from dataclasses import asdict, dataclass
from math import cos, pi, sin, sqrt

EARTH_RADIUS_M = 6_378_137.0
EARTH_MU_M3_S2 = 3.986004418e14


def _positive(value: float, name: str) -> float:
    if value <= 0:
        raise ValueError(f"{name} must be greater than zero")
    return float(value)


def _altitude_m(value: float) -> float:
    if value < 0:
        raise ValueError("altitude must not be negative")
    return float(value)


@dataclass(frozen=True)
class HohmannTransfer:
    initial_altitude_km: float
    target_altitude_km: float
    transfer_semi_major_axis_km: float
    first_delta_v_km_s: float
    second_delta_v_km_s: float
    total_delta_v_km_s: float
    transfer_time_s: float

    def as_dict(self) -> dict[str, float]:
        return asdict(self)


class OrbitalMechanicsService:
    """Stateless Keplerian calculations with explicit unit conversions."""

    @staticmethod
    def circular_velocity_si(altitude_m: float) -> float:
        radius = EARTH_RADIUS_M + _altitude_m(altitude_m)
        return sqrt(EARTH_MU_M3_S2 / radius)

    @staticmethod
    def escape_velocity_si(altitude_m: float) -> float:
        radius = EARTH_RADIUS_M + _altitude_m(altitude_m)
        return sqrt(2 * EARTH_MU_M3_S2 / radius)

    @staticmethod
    def vis_viva_velocity_si(radius_m: float, semi_major_axis_m: float) -> float:
        radius = _positive(radius_m, "radius_m")
        semi_major_axis = _positive(semi_major_axis_m, "semi_major_axis_m")
        term = 2 / radius - 1 / semi_major_axis
        if term <= 0:
            raise ValueError("radius and semi-major axis do not define a bound orbit")
        return sqrt(EARTH_MU_M3_S2 * term)

    @staticmethod
    def orbital_period_si(semi_major_axis_m: float) -> float:
        axis = _positive(semi_major_axis_m, "semi_major_axis_m")
        return 2 * pi * sqrt(axis**3 / EARTH_MU_M3_S2)

    @staticmethod
    def semi_major_axis_si(periapsis_altitude_m: float, apoapsis_altitude_m: float) -> float:
        periapsis = EARTH_RADIUS_M + _altitude_m(periapsis_altitude_m)
        apoapsis = EARTH_RADIUS_M + _altitude_m(apoapsis_altitude_m)
        return (periapsis + apoapsis) / 2

    @staticmethod
    def orbital_eccentricity(periapsis_altitude_m: float, apoapsis_altitude_m: float) -> float:
        periapsis = EARTH_RADIUS_M + _altitude_m(periapsis_altitude_m)
        apoapsis = EARTH_RADIUS_M + _altitude_m(apoapsis_altitude_m)
        return (apoapsis - periapsis) / (apoapsis + periapsis)

    @staticmethod
    def orbital_altitudes(semi_major_axis_m: float, eccentricity: float) -> dict[str, float]:
        axis = _positive(semi_major_axis_m, "semi_major_axis_m")
        if not 0 <= eccentricity < 1:
            raise ValueError("eccentricity must be in the range [0, 1)")
        return {
            "periapsis_altitude_m": axis * (1 - eccentricity) - EARTH_RADIUS_M,
            "apoapsis_altitude_m": axis * (1 + eccentricity) - EARTH_RADIUS_M,
        }

    @staticmethod
    def specific_orbital_energy_si(semi_major_axis_m: float) -> float:
        return -EARTH_MU_M3_S2 / (2 * _positive(semi_major_axis_m, "semi_major_axis_m"))

    @staticmethod
    def propagate_circular(altitude_m: float, initial_true_anomaly_deg: float, elapsed_s: float, inclination_deg: float = 0.0) -> dict[str, float]:
        radius = EARTH_RADIUS_M + _altitude_m(altitude_m)
        period = OrbitalMechanicsService.orbital_period_si(radius)
        mean_motion = 2 * pi / period
        anomaly_rad = (initial_true_anomaly_deg * pi / 180 + mean_motion * elapsed_s) % (2 * pi)
        return {"radius_m": radius, "period_s": period, "true_anomaly_deg": anomaly_rad * 180 / pi, "inclination_deg": inclination_deg % 360}

    @staticmethod
    def hohmann_transfer(initial_altitude_km: float, target_altitude_km: float) -> HohmannTransfer:
        initial_m = _altitude_m(initial_altitude_km * 1000)
        target_m = _altitude_m(target_altitude_km * 1000)
        r1 = EARTH_RADIUS_M + initial_m
        r2 = EARTH_RADIUS_M + target_m
        transfer_axis = (r1 + r2) / 2
        if r1 == r2:
            return HohmannTransfer(initial_altitude_km, target_altitude_km, transfer_axis / 1000, 0, 0, 0, 0)
        v1 = OrbitalMechanicsService.circular_velocity_si(initial_m)
        v2 = OrbitalMechanicsService.circular_velocity_si(target_m)
        transfer_v1 = OrbitalMechanicsService.vis_viva_velocity_si(r1, transfer_axis)
        transfer_v2 = OrbitalMechanicsService.vis_viva_velocity_si(r2, transfer_axis)
        first = abs(transfer_v1 - v1)
        second = abs(v2 - transfer_v2)
        return HohmannTransfer(initial_altitude_km, target_altitude_km, transfer_axis / 1000, first / 1000, second / 1000, (first + second) / 1000, pi * sqrt(transfer_axis**3 / EARTH_MU_M3_S2))

    # Backward-compatible km-based helpers used by the initial Phase 2 tests.
    @staticmethod
    def circular_velocity(altitude_km: float) -> float:
        return OrbitalMechanicsService.circular_velocity_si(altitude_km * 1000) / 1000

    @staticmethod
    def escape_velocity(altitude_km: float) -> float:
        return OrbitalMechanicsService.escape_velocity_si(altitude_km * 1000) / 1000

    @staticmethod
    def orbital_period(semi_major_axis_km: float) -> float:
        return OrbitalMechanicsService.orbital_period_si(semi_major_axis_km * 1000)

    @staticmethod
    def vis_viva_velocity(radius_km: float, semi_major_axis_km: float) -> float:
        return OrbitalMechanicsService.vis_viva_velocity_si(radius_km * 1000, semi_major_axis_km * 1000) / 1000

    @staticmethod
    def specific_orbital_energy(semi_major_axis_km: float) -> float:
        return OrbitalMechanicsService.specific_orbital_energy_si(semi_major_axis_km * 1000) / 1_000_000
