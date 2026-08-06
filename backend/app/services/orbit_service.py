class OrbitService:
    """
    Determines the most suitable orbit
    based on the mission objective.
    """

    MISSION_ORBITS = {
        "Earth Observation": "SSO",
        "Communication": "GEO",
        "Navigation": "MEO",
        "Science": "Polar",
        "ISS Cargo": "LEO",
        "Technology Demonstration": "LEO",
    }

    def recommend(self, mission_type: str) -> str:
        """
        Return the recommended orbit.

        If the mission type is unknown,
        default to Low Earth Orbit (LEO).
        """

        return self.MISSION_ORBITS.get(
            mission_type,
            "LEO",
        )