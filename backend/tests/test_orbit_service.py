from app.services.orbit_service import OrbitService

orbit_service = OrbitService()


def test_recommends_configured_orbit():
    assert orbit_service.recommend("Earth Observation") == "SSO"
    assert orbit_service.recommend("Communication") == "GEO"
    assert orbit_service.recommend("Navigation") == "MEO"


def test_unknown_mission_defaults_to_leo():
    assert orbit_service.recommend("Unknown") == "LEO"
