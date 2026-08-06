from app.services.launch_vehicle_service import LaunchVehicleService
from app.services.launch_site_service import LaunchSiteService
from app.services.orbit_service import OrbitService
from app.services.weather_service import WeatherService
from app.services.scoring_service import ScoringService
from app.validators.mission_validator import validate_mission
from app.core.logging_config import logger

# Initialize services
vehicle_service = LaunchVehicleService()
site_service = LaunchSiteService()
orbit_service = OrbitService()
weather_service = WeatherService()
scoring_service = ScoringService()


def generate_plan(
    mission_type: str,
    payload_mass: float,
    budget: int,
):
    logger.info("=" * 70)
    logger.info("🚀 NEW MISSION PLANNING REQUEST")
    logger.info(f"Mission Type : {mission_type}")
    logger.info(f"Payload      : {payload_mass} kg")
    logger.info(f"Budget       : ${budget:,}")

    # ----------------------------------------------------
    # Step 1 - Orbit Recommendation
    # ----------------------------------------------------
    orbit = orbit_service.recommend(mission_type)
    logger.info(f"✅ Orbit Selected: {orbit}")

    # ----------------------------------------------------
    # Step 2 - Launch Vehicle Recommendation
    # ----------------------------------------------------
    rocket = vehicle_service.recommend(
        payload_mass=payload_mass,
        orbit=orbit,
    )

    if rocket is None:
        logger.error("❌ No suitable launch vehicle found.")
        return {
            "status": "Mission planning failed",
            "errors": ["No suitable launch vehicle found."]
        }

    logger.info(
        f"✅ Rocket Selected: {rocket['name']} "
        f"({rocket['provider']})"
    )

    logger.info(
        f"Estimated Cost: ${int(rocket['launch_cost_usd']):,}"
    )

    logger.info(
        f"Reliability: {rocket['reliability']:.2f}"
    )

    # ----------------------------------------------------
    # Step 3 - Validation
    # ----------------------------------------------------
    errors = validate_mission(
        payload_mass=payload_mass,
        estimated_cost=int(rocket["launch_cost_usd"]),
        budget=budget,
    )

    if errors:
        logger.warning(f"❌ Validation Failed: {errors}")
        return {
            "status": "Mission validation failed",
            "errors": errors,
        }

    logger.info("✅ Mission validation passed")

    # ----------------------------------------------------
    # Step 4 - Launch Site Recommendation
    # ----------------------------------------------------
    site = site_service.recommend(orbit)

    if site is None:
        logger.error("❌ No suitable launch site found.")
        return {
            "status": "Mission planning failed",
            "errors": ["No suitable launch site found."]
        }

    logger.info(
        f"✅ Launch Site: {site['name']} ({site['country']})"
    )

    # ----------------------------------------------------
    # Step 5 - Weather
    # ----------------------------------------------------
    weather = weather_service.get_weather()

    logger.info(
        f"Weather: {weather['weather']} | "
        f"Launch Allowed: {weather['launch_allowed']}"
    )

    # ----------------------------------------------------
    # Step 6 - Mission Scoring
    # ----------------------------------------------------
    scores = scoring_service.calculate_score(
        estimated_cost=int(rocket["launch_cost_usd"]),
        budget=budget,
        reliability=float(rocket["reliability"]),
        launch_allowed=weather["launch_allowed"],
    )

    logger.info(
        f"Mission Score: {scores['mission_score']}/100"
    )

    logger.info(
        f"Budget Score: {scores['budget_score']}"
    )

    logger.info(
        f"Reliability Score: {scores['reliability_score']}"
    )

    logger.info(
        f"Weather Score: {scores['weather_score']}"
    )

    logger.info("✅ Mission planning completed successfully")
    logger.info("=" * 70)

    # ----------------------------------------------------
    # Response
    # ----------------------------------------------------
    return {
        "mission_type": mission_type,
        "payload_mass_kg": payload_mass,
        "budget": budget,
        "target_orbit": orbit,

        "recommended_vehicle": rocket["name"],
        "provider": rocket["provider"],
        "estimated_cost_usd": int(rocket["launch_cost_usd"]),
        "reliability": float(rocket["reliability"]),

        "launch_site": site["name"],
        "country": site["country"],
        "latitude": float(site["latitude"]),
        "longitude": float(site["longitude"]),

        "weather": weather["weather"],
        "launch_allowed": weather["launch_allowed"],

        "mission_score": scores["mission_score"],
        "budget_score": scores["budget_score"],
        "reliability_score": scores["reliability_score"],
        "weather_score": scores["weather_score"],

        "status": "Mission plan generated successfully 🚀"
    }