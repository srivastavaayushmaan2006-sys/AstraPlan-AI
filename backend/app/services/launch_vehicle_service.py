from pathlib import Path

import pandas as pd


DATA_PATH = (
    Path(__file__)
    .resolve()
    .parents[2]
    / "data"
    / "launch_vehicles.csv"
)


class LaunchVehicleService:
    """
    Evaluates launch vehicles and ranks compatible
    vehicles for a mission.
    """

    def __init__(self):
        self.df = pd.read_csv(DATA_PATH)

    def get_all(self):
        return self.df

    def recommend(
        self,
        payload_mass: float,
        orbit: str,
    ):
        """
        Return the highest-scoring compatible
        launch vehicle.
        """

        recommendations = self.rank_vehicles(
            payload_mass,
            orbit,
        )

        if not recommendations:
            return None

        return recommendations[0]

    def rank_vehicles(
        self,
        payload_mass: float,
        orbit: str,
    ):
        """
        Rank all compatible launch vehicles.

        Scoring:
            Payload suitability : 40
            Orbit compatibility  : 25
            Reliability          : 20
            Cost efficiency      : 15
            Reusability bonus    : 5

        Maximum possible score = 105.
        """

        orbit = orbit.upper().strip()

        capacity_columns = {
            "LEO": "max_payload_leo_kg",
            "SSO": "max_payload_sso_kg",
            "GTO": "max_payload_gto_kg",
            "GEO": "max_payload_geo_kg",
        }

        capacity_column = capacity_columns.get(
            orbit,
            "max_payload_leo_kg",
        )

        recommendations = []

        for _, rocket in self.df.iterrows():

            # ----------------------------------------
            # Payload capacity
            # ----------------------------------------

            capacity = float(
                rocket[capacity_column]
            )

            if capacity <= 0:
                continue

            if capacity < payload_mass:
                continue

            # ----------------------------------------
            # Orbit compatibility
            # ----------------------------------------

            supported_orbits = [
                item.strip().upper()
                for item in str(
                    rocket["supported_orbits"]
                ).split(",")
            ]

            if orbit not in supported_orbits:
                continue

            # ----------------------------------------
            # Payload margin
            # ----------------------------------------

            payload_margin = (
                capacity - payload_mass
            )

            payload_utilization = (
                payload_mass / capacity
            )

            # ----------------------------------------
            # Score
            # ----------------------------------------

            payload_score = 40

            orbit_score = 25

            reliability = float(
                rocket["reliability"]
            )

            reliability_score = (
                reliability * 20
            )

            launch_cost = float(
                rocket["launch_cost_usd"]
            )

            cost_score = max(
                0,
                15 - (
                    launch_cost / 10_000_000
                ),
            )

            reusable = str(
                rocket["reusable"]
            ).strip().lower()

            reusable_bonus = (
                5
                if reusable == "yes"
                else 0
            )

            score = (
                payload_score
                + orbit_score
                + reliability_score
                + cost_score
                + reusable_bonus
            )

            # ----------------------------------------
            # Build recommendation
            # ----------------------------------------

            recommendation = {
                "vehicle": rocket["vehicle"],
                "provider": rocket["provider"],
                "country": rocket["country"],

                "reusable": rocket["reusable"],

                "payload_capacity_kg": capacity,

                "payload_margin_kg": round(
                    payload_margin,
                    2,
                ),

                "payload_utilization": round(
                    payload_utilization,
                    4,
                ),

                "reliability": reliability,

                "launch_cost_usd": launch_cost,

                "supported_orbits":
                    supported_orbits,

                "score": round(
                    score,
                    2,
                ),

                "score_breakdown": {
                    "payload": payload_score,
                    "orbit": orbit_score,
                    "reliability": round(
                        reliability_score,
                        2,
                    ),
                    "cost": round(
                        cost_score,
                        2,
                    ),
                    "reusability": reusable_bonus,
                },
            }

            # ----------------------------------------
            # Explain recommendation
            # ----------------------------------------

            recommendation["reasons"] = (
                self._generate_reasons(
                    recommendation,
                    payload_mass,
                    orbit,
                )
            )

            recommendations.append(
                recommendation
            )

        # ----------------------------------------
        # Best → worst
        # ----------------------------------------

        recommendations.sort(
            key=lambda item: item["score"],
            reverse=True,
        )

        return recommendations

    def _generate_reasons(
        self,
        recommendation,
        payload_mass: float,
        orbit: str,
    ):
        """
        Generate human-readable reasons explaining
        why a vehicle is suitable for the mission.
        """

        reasons = []

        capacity = recommendation[
            "payload_capacity_kg"
        ]

        reliability = recommendation[
            "reliability"
        ]

        reusable = str(
            recommendation["reusable"]
        ).strip().lower()

        cost = recommendation[
            "launch_cost_usd"
        ]

        margin = recommendation[
            "payload_margin_kg"
        ]

        # Payload
        reasons.append(
            f"Payload of {payload_mass:,.0f} kg "
            f"is within the vehicle's "
            f"{capacity:,.0f} kg {orbit} capacity."
        )

        # Payload margin
        reasons.append(
            f"Payload margin: "
            f"{margin:,.0f} kg."
        )

        # Orbit
        reasons.append(
            f"Vehicle supports {orbit}."
        )

        # Reliability
        reasons.append(
            f"Reliability rating: "
            f"{reliability:.0%}."
        )

        # Cost
        reasons.append(
            f"Estimated launch cost: "
            f"${cost:,.0f}."
        )

        # Reusability
        if reusable == "yes":
            reasons.append(
                "Reusable launch vehicle receives "
                "an additional scoring bonus."
            )

        return reasons