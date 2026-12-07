"""Educational two-body orbital mechanics calculations.

All distances are kilometres, velocities are kilometres/second, time is seconds,
and angles are degrees unless a method says otherwise. These calculations assume
a spherical Earth, a point-mass gravitational field, and impulsive maneuvers. They
are useful for transparent mission-planning education, not flight dynamics or
launch operations.
"""

from dataclasses import dataclass
from math import pi, sqrt


EARTH_RADIUS_KM = 6378.137
EARTH_MU_KM3_S2 = 398600.4418


def _positive(value: float, name: str) -> float:
    if value <= 0:
        raise ValueError(f"{name} must be greater than zero")
    return float(value)


def _altitude(altitude_km: float) -> float:
    if altitude_km < 0:
        raise ValueError("altitude_km must not be negative")
    return float(altitude_km)


@dataclass(frozen=True)
class HohmannTransfer:
    """Idealized transfer summary between two circular Earth orbits."""

    initial_altitude_km: float
    target_altitude_km: float
    transfer_semi_major_axis_km: float
    first_delta_v_km_s: float
    second_delta_v_km_s: float
    total_delta_v_km_s: float
    transfer_time_s: float


class OrbitalMechanicsService:
    """Stateless calculations based on the classical two-body model."""

    @staticmethod
    def semi_major_axis_from_altitudes(
        periapsis_altitude_km: float,
        apoapsis_altitude_km: float,
    ) -> float:
        rp = EARTH_RADIUS_KM + _altitude(periapsis_altitude_km)
        ra = EARTH_RADIUS_KM + _altitude(apoapsis_altitude_km)
        return (rp + ra) / 2

    @staticmethod
    def orbital_period(semi_major_axis_km: float) -> float:
        a = _positive(semi_major_axis_km, "semi_major_axis_km")
        return 2 * pi * sqrt(a**3 / EARTH_MU_KM3_S2)

    @staticmethod
    def circular_velocity(altitude_km: float) -> float:
        radius = EARTH_RADIUS_KM + _altitude(altitude_km)
        return sqrt(EARTH_MU_KM3_S2 / radius)

    @staticmethod
    def escape_velocity(altitude_km: float) -> float:
        radius = EARTH_RADIUS_KM + _altitude(altitude_km)
        return sqrt(2 * EARTH_MU_KM3_S2 / radius)

    @staticmethod
    def vis_viva_velocity(
        radius_km: float,
        semi_major_axis_km: float,
    ) -> float:
        radius = _positive(radius_km, "radius_km")
        semi_major_axis = _positive(semi_major_axis_km, "semi_major_axis_km")
        term = 2 / radius - 1 / semi_major_axis
        if term <= 0:
            raise ValueError("radius and semi-major axis do not define a bound orbit")
        return sqrt(EARTH_MU_KM3_S2 * term)

    @staticmethod
    def specific_orbital_energy(semi_major_axis_km: float) -> float:
        a = _positive(semi_major_axis_km, "semi_major_axis_km")
        return -EARTH_MU_KM3_S2 / (2 * a)

    @staticmethod
    def hohmann_transfer(
        initial_altitude_km: float,
        target_altitude_km: float,
    ) -> HohmannTransfer:
        initial = _altitude(initial_altitude_km)
        target = _altitude(target_altitude_km)
        if initial == target:
            return HohmannTransfer(initial, target, EARTH_RADIUS_KM + initial, 0.0, 0.0, 0.0, 0.0)

        r1 = EARTH_RADIUS_KM + initial
        r2 = EARTH_RADIUS_KM + target
        transfer_a = (r1 + r2) / 2
        v1 = sqrt(EARTH_MU_KM3_S2 / r1)
        v2 = sqrt(EARTH_MU_KM3_S2 / r2)
        transfer_at_r1 = OrbitalMechanicsService.vis_viva_velocity(r1, transfer_a)
        transfer_at_r2 = OrbitalMechanicsService.vis_viva_velocity(r2, transfer_a)
        first = abs(transfer_at_r1 - v1)
        second = abs(v2 - transfer_at_r2)
        return HohmannTransfer(
            initial,
            target,
            transfer_a,
            first,
            second,
            first + second,
            pi * sqrt(transfer_a**3 / EARTH_MU_KM3_S2),
        )
