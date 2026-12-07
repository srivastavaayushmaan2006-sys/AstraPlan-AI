from app.api.v1.orbit import calculate_orbit, hohmann_transfer, propagate_orbit
from app.schemas.orbit import HohmannRequest, OrbitCalculationRequest, PropagationRequest


def test_calculate_orbit_returns_units_and_metadata():
    result = calculate_orbit(OrbitCalculationRequest(altitude_km=400))
    assert result["data"]["circular_velocity_km_s"] > 7
    assert result["metadata"]["units"]["distance"] == "km"


def test_propagation_advances_true_anomaly():
    result = propagate_orbit(PropagationRequest(altitude_km=400, elapsed_s=100))
    assert result["data"]["true_anomaly_deg"] > 0


def test_hohmann_endpoint_returns_delta_v():
    result = hohmann_transfer(HohmannRequest(initial_altitude_km=400, target_altitude_km=2000))
    assert result["data"]["total_delta_v_km_s"] > 0
