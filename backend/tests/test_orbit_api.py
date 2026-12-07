import math

from fastapi.testclient import TestClient

from app.main import app
from app.api.v1.orbit import calculate_orbit, hohmann_transfer, propagate_orbit
from app.schemas.orbit import HohmannRequest, OrbitCalculationRequest, PropagationRequest

client = TestClient(app)


def test_calculate_orbit_returns_units_and_metadata():
    result = calculate_orbit(OrbitCalculationRequest(altitude_km=400))
    assert result["data"]["circular_velocity_km_s"] > 7
    assert result["metadata"]["units"]["distance"] == "km"


def test_propagation_advances_true_anomaly():
    result = propagate_orbit(PropagationRequest(altitude_km=400, eccentricity=0.2, elapsed_s=100))
    assert result["data"]["true_anomaly_deg"] > 0
    assert len(result["data"]["position_km"]) == 3
    assert result["data"]["period_min"] > 0


def test_hohmann_endpoint_returns_delta_v():
    result = hohmann_transfer(HohmannRequest(initial_altitude_km=400, target_altitude_km=2000))
    assert result["data"]["total_delta_v_km_s"] > 0
    assert "delta_v_1_km_s" in result["data"]


def test_invalid_orbit_requests_return_422():
    finite_cases = [
        {"altitude_km": -1},
        {"altitude_km": 400, "eccentricity": 1},
        {"altitude_km": 400, "eccentricity": -0.1},
    ]
    for payload in finite_cases:
        assert client.post("/api/v1/orbit/calculate", json=payload).status_code == 422
    headers = {"Content-Type": "application/json"}
    for raw_payload in ["{\"altitude_km\": NaN}", "{\"altitude_km\": Infinity}"]:
        response = client.post("/api/v1/orbit/calculate", content=raw_payload, headers=headers)
        assert response.status_code == 422
        body = response.json()
        assert isinstance(body["detail"], list)
        assert math.isfinite(float(body["detail"][0]["input"])) is False
    assert client.post("/api/v1/orbit/propagate", json={"altitude_km": 400, "elapsed_s": -1}).status_code == 422
