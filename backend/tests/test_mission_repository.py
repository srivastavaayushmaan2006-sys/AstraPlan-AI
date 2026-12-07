from app.services.mission_repository import MissionRepository


def test_mission_repository_round_trip(tmp_path):
    repository = MissionRepository(f"sqlite:///{tmp_path / 'missions.db'}")
    mission = {"mission_type": "Earth Observation", "mission_score": 86}
    saved = repository.create(mission)
    assert saved["mission"] == mission
    assert repository.get(saved["id"])["mission"] == mission
    assert len(repository.list()) == 1
    assert repository.delete(saved["id"]) is True
    assert repository.get(saved["id"]) is None
