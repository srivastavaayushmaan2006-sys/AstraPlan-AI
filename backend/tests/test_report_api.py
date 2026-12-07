from fastapi.testclient import TestClient
import pytest

from app.main import app


client = TestClient(app)


def test_report_generation_accepts_minimal_valid_request():
    response = client.post("/api/v1/report/generate", json={
        "mission_type": "Earth Observation",
        "target_orbit": "LEO",
        "recommended_vehicle": "Test Vehicle",
    })
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/pdf")
    assert response.content.startswith(b"%PDF")


def test_report_generation_accepts_frontend_shaped_mission_payload():
    response = client.post("/api/v1/report/generate", json={
        "mission_type": "Earth Observation",
        "payload_mass_kg": 400,
        "budget": 100_000_000,
        "target_orbit": "SSO",
        "recommended_vehicle": "Example Vehicle",
        "provider": "Example Provider",
        "country": "Example Country",
        "vehicle_score": 104.5,
        "estimated_cost_usd": 25_000_000,
        "reliability": 0.98,
        "payload_capacity_kg": 500,
        "payload_margin_kg": 100,
        "payload_utilization": 0.8,
        "reusable": "Yes",
        "launch_site_country": "Example Country",
        "launch_site": "Example Site",
        "weather": "Favorable",
        "launch_allowed": True,
        "mission_score": 95,
        "budget_score": 30,
        "reliability_score": 39,
        "weather_score": 30,
        "recommendation_reasons": ["Payload fits."],
        "recommendation_warnings": [],
        "score_breakdown": {"payload": 40, "orbit": 25, "reliability": 19.6, "cost": 12.5, "reusability": 5},
        "alternatives": [{
            "vehicle": "Alternative Vehicle", "provider": "Alternative Provider", "country": "Example Country",
            "score": 103.25, "reliability": 0.95, "launch_cost_usd": 30_000_000,
            "payload_capacity_kg": 600, "payload_margin_kg": 200, "payload_utilization": 0.67,
            "reusable": "No", "reasons": [], "warnings": [],
        }],
    })
    assert response.status_code == 200
    assert response.content.startswith(b"%PDF")


def test_report_generation_rejects_invalid_values_with_422():
    cases = [
        {"mission_type": "EO", "target_orbit": "LEO"},
        {"mission_type": "EO", "target_orbit": "LEO", "recommended_vehicle": "V", "payload_mass_kg": "400"},
        {"mission_type": "EO", "target_orbit": "LEO", "recommended_vehicle": "V", "payload_mass_kg": -1},
        {"mission_type": "EO", "target_orbit": "LEO", "recommended_vehicle": "V", "orbital_metrics": {"reference_altitude_km": 400, "eccentricity": 1}},
        {"mission_type": "EO", "target_orbit": "LEO", "recommended_vehicle": "V", "alternatives": [{}]},
        {"mission_type": "EO", "target_orbit": "LEO", "recommended_vehicle": "V", "recommendation_reasons": ["x"] * 21},
    ]
    for payload in cases:
        response = client.post("/api/v1/report/generate", json=payload)
        assert response.status_code == 422
        assert isinstance(response.json()["detail"], list)


def test_report_generation_rejects_non_finite_json_literals():
    headers = {"Content-Type": "application/json"}
    for literal in ("NaN", "Infinity", "-Infinity"):
        response = client.post("/api/v1/report/generate", content=f'{{"mission_type":"EO","target_orbit":"LEO","recommended_vehicle":"V","reliability":{literal}}}', headers=headers)
        assert response.status_code == 422
        assert isinstance(response.json()["detail"], list)


@pytest.mark.parametrize(
    "field",
    ["payload_capacity_kg", "payload_margin_kg", "payload_utilization"],
)
@pytest.mark.parametrize("invalid", ["400", True])
def test_report_rejects_numeric_strings_and_booleans_in_all_top_level_numeric_fields(field, invalid):
    payload = {
        "mission_type": "EO",
        "target_orbit": "LEO",
        "recommended_vehicle": "V",
        field: invalid,
    }
    response = client.post("/api/v1/report/generate", json=payload)
    assert response.status_code == 422


def test_report_rejects_numeric_strings_in_nested_numeric_fields():
    cases = [
        {"orbital_metrics": {"reference_altitude_km": "400"}},
        {"score_breakdown": {"payload": True, "orbit": 1, "reliability": 1, "cost": 1, "reusability": 1}},
        {"alternatives": [{
            "vehicle": "V", "provider": "P", "country": "C", "score": 1,
            "reliability": "0.9", "launch_cost_usd": 1, "payload_capacity_kg": 1,
            "payload_margin_kg": 0, "payload_utilization": 0.5, "reusable": "No",
            "reasons": [], "warnings": [],
        }]},
    ]
    for nested in cases:
        payload = {"mission_type": "EO", "target_orbit": "LEO", "recommended_vehicle": "V", **nested}
        response = client.post("/api/v1/report/generate", json=payload)
        assert response.status_code == 422


def test_report_accepts_valid_numeric_boundaries():
    response = client.post("/api/v1/report/generate", json={
        "mission_type": "EO",
        "target_orbit": "LEO",
        "recommended_vehicle": "V",
        "payload_capacity_kg": 0,
        "payload_margin_kg": -1_000_000,
        "payload_utilization": 0,
        "reliability": 0,
        "orbital_metrics": {"reference_altitude_km": 0, "eccentricity": 0, "inclination_deg": -360},
    })
    assert response.status_code == 200
    assert response.content.startswith(b"%PDF")
