import math

import pytest

from app.services.orbital_mechanics_service import OrbitalMechanicsService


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
