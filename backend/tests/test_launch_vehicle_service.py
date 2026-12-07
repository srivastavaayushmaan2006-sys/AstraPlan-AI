from app.services.launch_vehicle_service import LaunchVehicleService


def test_ranked_vehicle_reports_capacity_metrics():
    service = LaunchVehicleService()

    recommendations = service.rank_vehicles(
        payload_mass=400,
        orbit="SSO",
    )

    assert recommendations
    selected = recommendations[0]
    assert selected["payload_capacity_kg"] >= 400
    assert selected["payload_margin_kg"] == (
        selected["payload_capacity_kg"] - 400
    )
    assert 0 < selected["payload_utilization"] <= 1
    assert "SSO" in selected["supported_orbits"]


def test_incompatible_payload_is_not_recommended():
    service = LaunchVehicleService()

    recommendations = service.rank_vehicles(
        payload_mass=1_000_000,
        orbit="LEO",
    )

    assert recommendations == []
