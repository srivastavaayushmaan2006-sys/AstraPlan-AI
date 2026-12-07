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
    """
    Handles launch-site loading and recommendation.
    """

    def __init__(self):
        self.df = pd.read_csv(DATA_PATH)

        # Clean column names in case the CSV contains
        # accidental spaces.
        self.df.columns = (
            self.df.columns
            .str.strip()
        )

    def get_all(self):
        """
        Return all available launch sites.
        """
        return self.df

    def recommend(self, orbit: str, vehicle: str | None = None):
        """
        Recommend a launch site capable of supporting the requested orbit
        and, when supplied, the selected launch vehicle.
        """

        orbit = orbit.upper().strip()

        candidates = self.df[
            self.df["supported_orbits"]
            .fillna("")
            .str.upper()
            .str.split("|")
            .apply(
                lambda orbits: orbit in [
                    item.strip()
                    for item in orbits
                ]
            )
        ]

        if vehicle is not None:
            vehicle_name = vehicle.strip().casefold()
            candidates = candidates[
                candidates["supported_vehicles"]
                .fillna("")
                .str.split("|")
                .apply(
                    lambda vehicles: vehicle_name in [
                        item.strip().casefold() for item in vehicles
                    ]
                )
            ]

        if candidates.empty:
            return None

        # Prefer sites supporting more launch vehicles.
        if "supported_vehicles" in candidates.columns:

            candidates = candidates.copy()

            candidates["vehicle_count"] = (
                candidates["supported_vehicles"]
                .fillna("")
                .apply(
                    lambda value: len(
                        [
                            vehicle.strip()
                            for vehicle in str(value).split(",")
                            if vehicle.strip()
                        ]
                    )
                )
            )

            candidates = candidates.sort_values(
                by="vehicle_count",
                ascending=False,
            )

        return candidates.iloc[0].to_dict()

    def get_by_name(self, site_name: str):
        """
        Find a launch site by name.
        """

        matches = self.df[
            self.df["name"]
            .fillna("")
            .str.strip()
            .str.lower()
            == site_name.strip().lower()
        ]

        if matches.empty:
            return None

        return matches.iloc[0].to_dict()

    def get_supported_sites(self, orbit: str):
        """
        Return all launch sites supporting
        the requested orbit.
        """

        orbit = orbit.upper().strip()

        candidates = self.df[
            self.df["supported_orbits"]
            .fillna("")
            .str.upper()
            .str.split("|")
            .apply(
                lambda orbits: orbit in [
                    item.strip()
                    for item in orbits
                ]
            )
        ]

        return candidates.to_dict(
            orient="records"
        )
