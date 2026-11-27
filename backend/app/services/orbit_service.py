class OrbitService:
    """
    Determines the most suitable target orbit
    based on the mission objective.
    """

    MISSION_ORBITS = {

        # Earth Imaging
        "Earth Observation": "SSO",

        # Communication satellites
        "Communication": "GEO",

        # Navigation constellations
        "Navigation": "MEO",

        # Polar science missions
        "Science": "Polar",

        # ISS missions
        "ISS Cargo": "LEO",

        "Crew": "LEO",

        # Technology demos
        "Technology Demonstration": "LEO",

        # Weather satellites
        "Weather": "SSO",

        # Military missions
        "Military": "SSO",

        # Deep-space missions
        "Deep Space": "GTO",
    }

    def recommend(self, mission_type: str) -> str:
        """
        Returns the recommended target orbit.

        Unknown mission types default to LEO.
        """

        mission_type = mission_type.strip()

        return self.MISSION_ORBITS.get(
            mission_type,
            "LEO",
        )