from app.services.scoring_service import ScoringService

scoring_service = ScoringService()


def test_perfect_mission():
    result = scoring_service.calculate_score(
        estimated_cost=30_000_000,
        budget=100_000_000,
        reliability=0.96,
        launch_allowed=True,
    )

    assert result["mission_score"] == 98
    assert result["budget_score"] == 30
    assert result["reliability_score"] == 38
    assert result["weather_score"] == 30


def test_bad_weather():
    result = scoring_service.calculate_score(
        estimated_cost=30_000_000,
        budget=100_000_000,
        reliability=0.96,
        launch_allowed=False,
    )

    assert result["weather_score"] == 0
    assert result["mission_score"] == 68


def test_over_budget():
    result = scoring_service.calculate_score(
        estimated_cost=120_000_000,
        budget=100_000_000,
        reliability=0.96,
        launch_allowed=True,
    )

    assert result["budget_score"] == 0