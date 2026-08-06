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
    def __init__(self):
        self.df = pd.read_csv(DATA_PATH)

    def get_all(self):
        return self.df

    def recommend(self, payload_mass: float, orbit: str):
        orbit = orbit.upper()

        candidates = self.df[
            (self.df["max_payload_leo_kg"] >= payload_mass)
            &
            (self.df["supported_orbits"].str.contains(orbit))
        ]

        if candidates.empty:
            return None

        candidates = candidates.sort_values(
            by=["launch_cost_usd", "reliability"],
            ascending=[True, False]
        )

        return candidates.iloc[0].to_dict()