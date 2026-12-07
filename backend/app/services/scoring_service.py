class ScoringService:
    """
    Calculates a mission quality score.
    """

    def calculate_score(
        self,
        estimated_cost: int,
        budget: int,
        reliability: float,
        launch_allowed: bool,
    ):
        # -----------------------------
        # Budget Score (30 points)
        # -----------------------------

        budget_usage = estimated_cost / budget

        if budget_usage <= 0.5:
            budget_score = 30

        elif budget_usage <= 0.75:
            budget_score = 25

        elif budget_usage <= 1:
            budget_score = 20

        else:
            budget_score = 0

        # -----------------------------
        # Reliability Score (40 points)
        # -----------------------------

        reliability_score = int(
            reliability * 40
        )

        # -----------------------------
        # Weather Score (30 points)
        # -----------------------------

        weather_score = (
            30
            if launch_allowed
            else 0
        )

        # -----------------------------
        # Total Mission Score
        # -----------------------------

        total_score = (
            budget_score
            + reliability_score
            + weather_score
        )

        return {
            "mission_score": total_score,
            "budget_score": budget_score,
            "reliability_score": reliability_score,
            "weather_score": weather_score,
        }