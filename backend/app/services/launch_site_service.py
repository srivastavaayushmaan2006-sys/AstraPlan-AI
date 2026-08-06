from pathlib import Path

import pandas as pd


DATA_PATH = (
    Path(__file__)
    .resolve()
    .parents[2]
    / "data"
    / "launch_sites.csv"
)


class LaunchSiteService:
    def __init__(self):
        self.df = pd.read_csv(DATA_PATH)

    def recommend(self, orbit: str):
        orbit = orbit.upper()

        candidates = self.df[
            self.df["supported_orbits"].str.contains(orbit)
        ]

        if candidates.empty:
            return None

        return candidates.iloc[0].to_dict()