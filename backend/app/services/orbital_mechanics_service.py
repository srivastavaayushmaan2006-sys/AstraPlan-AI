"""Idealized two-body orbital mechanics.

All calculations use SI units internally. Public compatibility helpers retain
the project's existing km/km/s convention. For elliptical orbit inputs,
``altitude_km`` means periapsis altitude above the spherical Earth surface.
The propagator excludes drag, perturbations, thrust arcs, and launch safety.
"""
from dataclasses import asdict, dataclass
from math import atan2, cos, isfinite, pi, sin, sqrt

EARTH_RADIUS_M = 6_378_137.0
EARTH_MU_M3_S2 = 3.986004418e14


def _finite(value: float, name: str) -> float:
    if not isfinite(value):
        raise ValueError(f"{name} must be finite")
    return float(value)


def _altitude_m(value: float) -> float:
    value = _finite(value, "altitude")
    if value < 0:
        raise ValueError("altitude must not be negative")
    return value


def _positive(value: float, name: str) -> float:
    value = _finite(value, name)
    if value <= 0:
        raise ValueError(f"{name} must be greater than zero")
    return value


def _eccentricity(value: float) -> float:
    value = _finite(value, "eccentricity")
    if not 0 <= value < 1:
        raise ValueError("eccentricity must be in the range [0, 1)")
    return value


@dataclass(frozen=True)
class HohmannTransfer:
    initial_altitude_km: float
    target_altitude_km: float
    transfer_semi_major_axis_km: float
    delta_v_1_km_s: float
    delta_v_2_km_s: float
    total_delta_v_km_s: float
    transfer_time_s: float

    def as_dict(self) -> dict[str, float]:
        values = asdict(self)
        # Keep the original response keys for existing clients while exposing
        # the canonical delta_v_1/delta_v_2 names going forward.
        values["first_delta_v_km_s"] = self.delta_v_1_km_s
        values["second_delta_v_km_s"] = self.delta_v_2_km_s
        return values


class OrbitalMechanicsService:
    """Stateless Keplerian calculations with explicit unit conversions."""

    @staticmethod
    def circular_velocity_si(altitude_m: float) -> float:
        return sqrt(EARTH_MU_M3_S2 / (EARTH_RADIUS_M + _altitude_m(altitude_m)))

    @staticmethod
    def escape_velocity_si(altitude_m: float) -> float:
        return sqrt(2 * EARTH_MU_M3_S2 / (EARTH_RADIUS_M + _altitude_m(altitude_m)))

    @staticmethod
    def vis_viva_velocity_si(radius_m: float, semi_major_axis_m: float) -> float:
        radius = _positive(radius_m, "radius_m")
        axis = _positive(semi_major_axis_m, "semi_major_axis_m")
        term = 2 / radius - 1 / axis
        if term <= 0:
            raise ValueError("radius and semi-major axis do not define a bound orbit")
        return sqrt(EARTH_MU_M3_S2 * term)

    @staticmethod
    def orbital_period_si(semi_major_axis_m: float) -> float:
        axis = _positive(semi_major_axis_m, "semi_major_axis_m")
        return 2 * pi * sqrt(axis**3 / EARTH_MU_M3_S2)

    @staticmethod
    def semi_major_axis_si(periapsis_altitude_m: float, apoapsis_altitude_m: float) -> float:
        return ((EARTH_RADIUS_M + _altitude_m(periapsis_altitude_m)) + (EARTH_RADIUS_M + _altitude_m(apoapsis_altitude_m))) / 2

    @staticmethod
    def orbital_eccentricity(periapsis_altitude_m: float, apoapsis_altitude_m: float) -> float:
        periapsis = EARTH_RADIUS_M + _altitude_m(periapsis_altitude_m)
        apoapsis = EARTH_RADIUS_M + _altitude_m(apoapsis_altitude_m)
        return (apoapsis - periapsis) / (apoapsis + periapsis)

    @staticmethod
    def orbital_altitudes(semi_major_axis_m: float, eccentricity: float) -> dict[str, float]:
        axis = _positive(semi_major_axis_m, "semi_major_axis_m")
        e = _eccentricity(eccentricity)
        return {"periapsis_altitude_m": axis * (1 - e) - EARTH_RADIUS_M, "apoapsis_altitude_m": axis * (1 + e) - EARTH_RADIUS_M}

    @staticmethod
    def specific_orbital_energy_si(semi_major_axis_m: float) -> float:
        return -EARTH_MU_M3_S2 / (2 * _positive(semi_major_axis_m, "semi_major_axis_m"))

    @staticmethod
    def _solve_kepler(mean_anomaly_rad: float, eccentricity: float) -> float:
        e = _eccentricity(eccentricity)
        mean = mean_anomaly_rad % (2 * pi)
        lower, upper = 0.0, 2 * pi
        eccentric_anomaly = mean if e < 0.8 else pi
        for _ in range(50):
            residual = eccentric_anomaly - e * sin(eccentric_anomaly) - mean
            if abs(residual) < 1e-13:
                return eccentric_anomaly
            if residual > 0:
                upper = eccentric_anomaly
            else:
                lower = eccentric_anomaly
            derivative = 1 - e * cos(eccentric_anomaly)
            candidate = eccentric_anomaly - residual / derivative
            if not lower < candidate < upper:
                candidate = (lower + upper) / 2
            eccentric_anomaly = candidate
        raise ValueError("Kepler equation did not converge")

    @staticmethod
    def _true_to_eccentric(true_anomaly_rad: float, eccentricity: float) -> float:
        e = _eccentricity(eccentricity)
        return 2 * atan2(sqrt(1 - e) * sin(true_anomaly_rad / 2), sqrt(1 + e) * cos(true_anomaly_rad / 2))

    @staticmethod
    def propagate(periapsis_altitude_m: float, eccentricity: float, initial_true_anomaly_deg: float, elapsed_s: float, inclination_deg: float = 0.0) -> dict[str, object]:
        initial_true_anomaly_deg = _finite(initial_true_anomaly_deg, "initial_true_anomaly_deg")
        elapsed_s = _finite(elapsed_s, "elapsed_s")
        if elapsed_s < 0:
            raise ValueError("elapsed_s must not be negative")
        e = _eccentricity(eccentricity)
        rp = EARTH_RADIUS_M + _altitude_m(periapsis_altitude_m)
        axis = rp / (1 - e)
        period = OrbitalMechanicsService.orbital_period_si(axis)
        initial_eccentric = OrbitalMechanicsService._true_to_eccentric(initial_true_anomaly_deg * pi / 180, e)
        initial_mean = initial_eccentric - e * sin(initial_eccentric)
        eccentric_anomaly = OrbitalMechanicsService._solve_kepler(initial_mean + 2 * pi * elapsed_s / period, e)
        true_anomaly = 2 * atan2(sqrt(1 + e) * sin(eccentric_anomaly / 2), sqrt(1 - e) * cos(eccentric_anomaly / 2))
        radius = axis * (1 - e * cos(eccentric_anomaly))
        velocity = OrbitalMechanicsService.vis_viva_velocity_si(radius, axis)
        inclination = _finite(inclination_deg, "inclination_deg") * pi / 180
        x = radius * cos(true_anomaly)
        y = radius * sin(true_anomaly) * cos(inclination)
        z = radius * sin(true_anomaly) * sin(inclination)
        return {"radius_m": radius, "radius_km": radius / 1000, "period_s": period, "period_min": period / 60, "true_anomaly_deg": (true_anomaly * 180 / pi) % 360, "eccentric_anomaly_deg": (eccentric_anomaly * 180 / pi) % 360, "position_km": [x / 1000, y / 1000, z / 1000], "velocity_km_s": velocity / 1000, "specific_orbital_energy_km2_s2": OrbitalMechanicsService.specific_orbital_energy_si(axis) / 1_000_000, "inclination_deg": inclination_deg % 360}

    @staticmethod
    def propagate_circular(altitude_m: float, initial_true_anomaly_deg: float, elapsed_s: float, inclination_deg: float = 0.0) -> dict[str, object]:
        """Compatibility wrapper for the original circular propagation API."""
        return OrbitalMechanicsService.propagate(altitude_m, 0.0, initial_true_anomaly_deg, elapsed_s, inclination_deg)

    @staticmethod
    def hohmann_transfer(initial_altitude_km: float, target_altitude_km: float) -> HohmannTransfer:
        initial_m = _altitude_m(initial_altitude_km * 1000)
        target_m = _altitude_m(target_altitude_km * 1000)
        r1, r2 = EARTH_RADIUS_M + initial_m, EARTH_RADIUS_M + target_m
        transfer_axis = (r1 + r2) / 2
        if r1 == r2:
            return HohmannTransfer(initial_altitude_km, target_altitude_km, transfer_axis / 1000, 0, 0, 0, 0)
        delta_1 = abs(OrbitalMechanicsService.vis_viva_velocity_si(r1, transfer_axis) - OrbitalMechanicsService.circular_velocity_si(initial_m))
        delta_2 = abs(OrbitalMechanicsService.circular_velocity_si(target_m) - OrbitalMechanicsService.vis_viva_velocity_si(r2, transfer_axis))
        return HohmannTransfer(initial_altitude_km, target_altitude_km, transfer_axis / 1000, delta_1 / 1000, delta_2 / 1000, (delta_1 + delta_2) / 1000, pi * sqrt(transfer_axis**3 / EARTH_MU_M3_S2))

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
