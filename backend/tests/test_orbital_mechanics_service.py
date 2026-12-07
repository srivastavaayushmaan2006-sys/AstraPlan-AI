import math

import pytest

from app.services.orbital_mechanics_service import EARTH_MU_M3_S2, EARTH_RADIUS_M, OrbitalMechanicsService


service = OrbitalMechanicsService()


def test_low_earth_circular_velocity_is_reasonable():
    velocity = service.circular_velocity(400)
    assert velocity == pytest.approx(7.67, abs=0.03)


def test_orbital_period_of_low_earth_orbit_is_reasonable():
    period_minutes = service.orbital_period(6378.137 + 400) / 60
    assert period_minutes == pytest.approx(92.4, abs=0.5)


def test_hohmann_transfer_is_symmetric_in_total_delta_v():
    transfer = service.hohmann_transfer(400, 2000)
    reverse = service.hohmann_transfer(2000, 400)
    assert transfer.total_delta_v_km_s == pytest.approx(reverse.total_delta_v_km_s)
    assert transfer.transfer_time_s > 0


def test_vis_viva_matches_circular_velocity():
    radius = 6378.137 + 700
    assert service.vis_viva_velocity(radius, radius) == pytest.approx(service.circular_velocity(700))


@pytest.mark.parametrize("method, args", [
    (service.circular_velocity, (-1,)),
    (service.orbital_period, (0,)),
    (service.hohmann_transfer, ((-1, 400))),
])
def test_invalid_inputs_are_rejected(method, args):
    with pytest.raises(ValueError):
        method(*args)


def test_specific_energy_is_negative_for_a_bound_orbit():
    assert service.specific_orbital_energy(7000) == pytest.approx(-398600.4418 / 14000)
    assert math.isfinite(service.escape_velocity(400))


def test_circular_propagation_compatibility_wrapper_matches_general_solver():
    legacy = service.propagate_circular(400_000, 25, 1200, 51.6)
    general = service.propagate(400_000, 0, 25, 1200, 51.6)
    assert legacy["true_anomaly_deg"] == pytest.approx(general["true_anomaly_deg"])
    assert legacy["radius_km"] == pytest.approx(6778.137)


def test_elliptical_propagation_preserves_periapsis_and_apoapsis():
    periapsis = service.propagate(400_000, 0.2, 0, 0)
    apoapsis = service.propagate(400_000, 0.2, 180, 0)
    assert periapsis["radius_km"] == pytest.approx(6778.137)
    assert apoapsis["radius_km"] == pytest.approx(6778.137 * 1.2 / 0.8)


def test_kepler_propagation_returns_to_initial_position_after_one_period():
    initial = service.propagate(400_000, 0.3, 42, 0)
    after_period = service.propagate(400_000, 0.3, 42, initial["period_s"])
    assert after_period["position_km"] == pytest.approx(initial["position_km"], abs=1e-6)


def test_elliptical_energy_and_velocity_are_consistent():
    result = service.propagate(400_000, 0.25, 90, 500)
    radius_m = result["radius_m"]
    axis_m = -398600441800000.0 / (2 * result["specific_orbital_energy_km2_s2"] * 1_000_000)
    assert result["velocity_km_s"] == pytest.approx(service.vis_viva_velocity(radius_m / 1000, axis_m / 1000))
    mu_km3_s2 = 398600.4418
    independent_energy = (result["velocity_km_s"] ** 2) / 2 - mu_km3_s2 / result["radius_km"]
    assert result["specific_orbital_energy_km2_s2"] == pytest.approx(independent_energy)
    position = result["position_km"]
    assert math.sqrt(sum(component**2 for component in position)) == pytest.approx(result["radius_km"])


@pytest.mark.parametrize("eccentricity", [0.8, 0.95, 0.99])
@pytest.mark.parametrize("true_anomaly", [0.0, 1e-8, 179.999999, 180.0])
def test_high_eccentricity_kepler_propagation_is_finite_and_convergent(eccentricity, true_anomaly):
    result = service.propagate(400_000, eccentricity, true_anomaly, 10.0, 45.0)
    assert all(math.isfinite(float(value)) for value in [result["radius_km"], result["velocity_km_s"], result["period_s"], result["true_anomaly_deg"]])
    assert all(math.isfinite(float(value)) for value in result["position_km"])


def test_near_apoapsis_propagation_has_expected_large_radius():
    result = service.propagate(400_000, 0.99, 180.0, 0.0)
    expected = (EARTH_RADIUS_M + 400_000) * (1 + 0.99) / 0.01 / 1000
    assert result["radius_km"] == pytest.approx(expected)


def test_hohmann_transfer_matches_independent_400_to_2000_reference():
    mu = EARTH_MU_M3_S2 / 1_000_000_000  # km^3/s^2
    r1, r2 = 6378.137 + 400, 6378.137 + 2000
    transfer_axis = (r1 + r2) / 2
    v1, v2 = math.sqrt(mu / r1), math.sqrt(mu / r2)
    transfer_v1, transfer_v2 = math.sqrt(mu * (2 / r1 - 1 / transfer_axis)), math.sqrt(mu * (2 / r2 - 1 / transfer_axis))
    expected_dv1, expected_dv2 = abs(transfer_v1 - v1), abs(v2 - transfer_v2)
    expected_time = math.pi * math.sqrt(transfer_axis**3 / mu)
    result = service.hohmann_transfer(400, 2000).as_dict()
    assert result["transfer_semi_major_axis_km"] == pytest.approx(transfer_axis)
    assert result["delta_v_1_km_s"] == pytest.approx(expected_dv1)
    assert result["delta_v_2_km_s"] == pytest.approx(expected_dv2)
    assert result["total_delta_v_km_s"] == pytest.approx(expected_dv1 + expected_dv2)
    assert result["transfer_time_s"] == pytest.approx(expected_time)
    assert result["first_delta_v_km_s"] == result["delta_v_1_km_s"]
    assert result["second_delta_v_km_s"] == result["delta_v_2_km_s"]


def test_equal_altitude_hohmann_transfer_is_zero():
    result = service.hohmann_transfer(400, 400).as_dict()
    assert result["total_delta_v_km_s"] == 0
    assert result["transfer_time_s"] == 0


@pytest.mark.parametrize("method, args", [
    (service.propagate, (400_000, 1.0, 0, 0)),
    (service.propagate, (400_000, 0.1, 0, -1)),
    (service.propagate, (float("nan"), 0, 0, 0)),
    (service.propagate, (400_000, float("inf"), 0, 0)),
])
def test_propagation_rejects_invalid_inputs(method, args):
    with pytest.raises(ValueError):
        method(*args)
