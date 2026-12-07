from app.services.launch_site_service import LaunchSiteService


def test_launch_site_recommendation_matches_selected_vehicle_and_orbit():
    service = LaunchSiteService()

    site = service.recommend("SSO", vehicle="Electron")

    assert site is not None
    assert "SSO" in site["supported_orbits"]
    assert "Electron" in site["supported_vehicles"]


def test_launch_site_recommendation_returns_none_for_unknown_vehicle():
    service = LaunchSiteService()

    assert service.recommend("SSO", vehicle="Unknown Vehicle") is None
