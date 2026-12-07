import json

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import app
from app.schemas.mission import MissionAlternative, MissionResponse


client = TestClient(app)


def _valid_request() -> dict:
    return {
        "mission_type": "Earth Observation",
        "payload_mass": 1,
        "budget": 10**15,
    }


def test_valid_mission_request_preserves_frontend_contract():
    response = client.post("/api/v1/mission/plan", json=_valid_request())
    assert response.status_code == 200
    assert response.json()["mission_type"] == "Earth Observation"


@pytest.mark.parametrize(
    "payload",
    [
        {"payload_mass": -1},
        {"budget": -1},
        {"mission_type": ""},
        {"mission_type": "Unsupported mission"},
        {"payload_mass": 1_000_001},
        {"budget": 10**15 + 1},
    ],
)
def test_invalid_mission_requests_return_422(payload: dict):
    request = _valid_request()
    request.update(payload)
    response = client.post("/api/v1/mission/plan", json=request)
    assert response.status_code == 422
    assert isinstance(response.json()["detail"], list)


@pytest.mark.parametrize("literal", ["NaN", "Infinity", "-Infinity"])
def test_non_finite_mission_numbers_return_422(literal: str):
    body = json.dumps(_valid_request()).replace("1, \"budget\"", f"{literal}, \"budget\"")
    response = client.post(
        "/api/v1/mission/plan",
        content=body,
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 422
    assert isinstance(response.json()["detail"], list)


def test_mission_response_rejects_invalid_numeric_values():
    response = client.post("/api/v1/mission/plan", json=_valid_request())
    assert response.status_code == 200
    result = response.json()
    result["latitude"] = 91
    with pytest.raises(ValidationError):
        MissionResponse.model_validate(result)


def test_vehicle_score_contract_accepts_100_and_105_but_rejects_above_105():
    alternative = {
        "vehicle": "Vehicle",
        "provider": "Provider",
        "country": "Country",
        "score": 100,
        "reliability": 0.9,
        "launch_cost_usd": 1,
        "payload_capacity_kg": 1,
        "payload_margin_kg": 0,
        "payload_utilization": 1,
        "reusable": "Yes",
        "reasons": [],
        "warnings": [],
    }
    assert MissionAlternative.model_validate(alternative).score == 100
    alternative["score"] = 105
    assert MissionAlternative.model_validate(alternative).score == 105
    alternative["score"] = 105.01
    with pytest.raises(ValidationError):
        MissionAlternative.model_validate(alternative)


@pytest.mark.parametrize("method, path", [("get", "/api/v1/missions"), ("delete", "/api/v1/missions/example")])
def test_server_mission_crud_is_disabled_by_default(method: str, path: str, monkeypatch):
    monkeypatch.delenv("ASTRAPLAN_ENABLE_MISSION_CRUD", raising=False)
    response = getattr(client, method)(path)
    assert response.status_code == 404
    assert "browser-local archive" in response.json()["detail"]


def test_server_mission_crud_can_be_enabled_explicitly(monkeypatch):
    monkeypatch.setenv("ASTRAPLAN_ENABLE_MISSION_CRUD", "true")
    response = client.get("/api/v1/missions")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
