class MissionDecisionService:
    """
    Explains why a launch vehicle was selected
    for a mission.
    """

    def explain(
        self,
        vehicle: dict,
        payload_mass: float,
        orbit: str,
        budget: int,
    ) -> dict:

        reasons = []
        warnings = []

        # ----------------------------------------
        # Payload
        # ----------------------------------------

        capacity = float(
            vehicle["payload_capacity_kg"]
        )

        margin = capacity - payload_mass

        reasons.append(
            f"Payload fits with "
            f"{margin:,.0f} kg of capacity remaining."
        )

        # ----------------------------------------
        # Orbit
        # ----------------------------------------

        supported_orbits = vehicle[
            "supported_orbits"
        ]

        if orbit.upper() in supported_orbits:
            reasons.append(
                f"Vehicle supports the "
                f"{orbit.upper()} target orbit."
            )
        else:
            warnings.append(
                f"Vehicle does not directly support "
                f"{orbit.upper()}."
            )

        # ----------------------------------------
        # Reliability
        # ----------------------------------------

        reliability = float(
            vehicle["reliability"]
        )

        reasons.append(
            f"Reliability rating: "
            f"{reliability:.0%}."
        )

        # ----------------------------------------
        # Cost
        # ----------------------------------------

        cost = float(
            vehicle["launch_cost_usd"]
        )

        if cost <= budget:
            reasons.append(
                f"Estimated launch cost of "
                f"${cost:,.0f} is within budget."
            )
        else:
            warnings.append(
                f"Estimated launch cost of "
                f"${cost:,.0f} exceeds the budget."
            )

        # ----------------------------------------
        # Reusability
        # ----------------------------------------

        reusable = str(
            vehicle["reusable"]
        ).strip().lower()

        if reusable == "yes":
            reasons.append(
                "Reusable launch vehicle."
            )

        # ----------------------------------------
        # Overall assessment
        # ----------------------------------------

        if not warnings:
            assessment = (
                "Strong mission candidate."
            )
        else:
            assessment = (
                "Mission candidate has "
                "identified constraints."
            )

        return {
            "assessment": assessment,
            "reasons": reasons,
            "warnings": warnings,
        }