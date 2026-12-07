from app.services.launch_vehicle_service import LaunchVehicleService
from app.services.launch_site_service import LaunchSiteService
from app.services.orbit_service import OrbitService
from app.services.weather_service import WeatherService
from app.services.scoring_service import ScoringService

from app.validators.mission_validator import validate_mission
from app.core.logging_config import logger


# ----------------------------------------------------
# Initialize Services
# ----------------------------------------------------

vehicle_service = LaunchVehicleService()
site_service = LaunchSiteService()
orbit_service = OrbitService()
weather_service = WeatherService()
scoring_service = ScoringService()


# ----------------------------------------------------
# Recommendation Explanation
# ----------------------------------------------------

def build_vehicle_reasons(
    vehicle: dict,
    payload_mass: float,
    orbit: str,
    budget: int,
):
    reasons = []
    warnings = []

    capacity = float(
        vehicle["payload_capacity_kg"]
    )

    margin = float(
        vehicle["payload_margin_kg"]
    )

    reliability = float(
        vehicle["reliability"]
    )

    cost = float(
        vehicle["launch_cost_usd"]
    )

    # ----------------------------------------
    # Payload
    # ----------------------------------------

    reasons.append(
        f"Payload fits with "
        f"{margin:,.0f} kg of capacity remaining."
    )

    # ----------------------------------------
    # Orbit
    # ----------------------------------------

    if orbit.upper() in vehicle["supported_orbits"]:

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

    reasons.append(
        f"Reliability rating: "
        f"{reliability:.0%}."
    )

    # ----------------------------------------
    # Cost
    # ----------------------------------------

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

    if str(
        vehicle["reusable"]
    ).strip().lower() == "yes":

        reasons.append(
            "Reusable launch vehicle."
        )

    # ----------------------------------------
    # Payload utilization
    # ----------------------------------------

    utilization = float(
        vehicle["payload_utilization"]
    )

    reasons.append(
        f"Payload utilization is "
        f"{utilization:.1%}."
    )

    # ----------------------------------------
    # Overall
    # ----------------------------------------

    if warnings:

        assessment = (
            "Mission candidate has identified "
            "constraints."
        )

    else:

        assessment = (
            "Strong mission candidate."
        )

    return {
        "assessment": assessment,
        "reasons": reasons,
        "warnings": warnings,
    }


# ----------------------------------------------------
# Generate Mission Plan
# ----------------------------------------------------

def generate_plan(
    mission_type: str,
    payload_mass: float,
    budget: int,
):

    logger.info("=" * 70)
    logger.info("🚀 NEW MISSION REQUEST")
    logger.info(
        f"Mission Type : {mission_type}"
    )
    logger.info(
        f"Payload      : {payload_mass} kg"
    )
    logger.info(
        f"Budget       : ${budget:,}"
    )

    # ------------------------------------------------
    # Step 1 - Target Orbit
    # ------------------------------------------------

    orbit = orbit_service.recommend(
        mission_type
    )

    logger.info(
        f"Target Orbit: {orbit}"
    )

    # ------------------------------------------------
    # Step 2 - Rank Vehicles
    # ------------------------------------------------

    recommendations = vehicle_service.rank_vehicles(
        payload_mass=payload_mass,
        orbit=orbit,
    )

    if not recommendations:

        logger.error(
            "No suitable launch vehicle found."
        )

        return {
            "status": "Mission planning failed",
            "errors": [
                f"No launch vehicle can carry "
                f"{payload_mass} kg to {orbit}."
            ],
        }

    # ------------------------------------------------
    # Best Vehicle
    # ------------------------------------------------

    rocket = recommendations[0]

    # Build explanation
    decision = build_vehicle_reasons(
        vehicle=rocket,
        payload_mass=payload_mass,
        orbit=orbit,
        budget=budget,
    )

    logger.info(
        f"Rocket Selected: "
        f"{rocket['vehicle']} "
        f"({rocket['provider']})"
    )

    logger.info(
        f"Vehicle Score: "
        f"{rocket['score']}"
    )

    logger.info(
        f"Estimated Cost: "
        f"${int(rocket['launch_cost_usd']):,}"
    )

    logger.info(
        f"Reliability: "
        f"{rocket['reliability']:.2f}"
    )

    # ------------------------------------------------
    # Step 3 - Budget Validation
    # ------------------------------------------------

    errors = validate_mission(
        payload_mass=payload_mass,
        estimated_cost=int(
            rocket["launch_cost_usd"]
        ),
        budget=budget,
    )

    if errors:

        logger.warning(errors)

        return {
            "status": "Mission validation failed",
            "errors": errors,
        }

    logger.info(
        "Mission validation passed"
    )

    # ------------------------------------------------
    # Step 4 - Launch Site
    # ------------------------------------------------

    site = site_service.recommend(
        orbit,
        vehicle=rocket["vehicle"],
    )

    if site is None:

        logger.error(
            "No suitable launch site found."
        )

        return {
            "status": "Mission planning failed",
            "errors": [
                f"No launch site in the project data supports both "
                f"{rocket['vehicle']} and the {orbit} target orbit."
            ],
        }

    logger.info(
        f"Launch Site: "
        f"{site['name']} "
        f"({site['country']})"
    )

    # ------------------------------------------------
    # Step 5 - Weather
    # ------------------------------------------------

    weather = weather_service.get_weather()

    logger.info(
        f"Weather: {weather['weather']}"
    )

    logger.info(
        f"Launch Allowed: "
        f"{weather['launch_allowed']}"
    )

    # ------------------------------------------------
    # Step 6 - Mission Score
    # ------------------------------------------------

    scores = scoring_service.calculate_score(
        estimated_cost=int(
            rocket["launch_cost_usd"]
        ),
        budget=budget,
        reliability=float(
            rocket["reliability"]
        ),
        launch_allowed=weather[
            "launch_allowed"
        ],
    )

    logger.info(
        f"Mission Score: "
        f"{scores['mission_score']}/100"
    )

    # ------------------------------------------------
    # Step 7 - Alternatives
    # ------------------------------------------------

    alternatives = []

    for alternative in recommendations[1:4]:

        alternative_decision = build_vehicle_reasons(
            vehicle=alternative,
            payload_mass=payload_mass,
            orbit=orbit,
            budget=budget,
        )

        alternatives.append(
            {
                "vehicle": alternative[
                    "vehicle"
                ],

                "provider": alternative[
                    "provider"
                ],

                "country": alternative[
                    "country"
                ],

                "score": alternative[
                    "score"
                ],

                "reliability": alternative[
                    "reliability"
                ],

                "launch_cost_usd": int(
                    alternative[
                        "launch_cost_usd"
                    ]
                ),

                "payload_capacity_kg":
                    alternative[
                        "payload_capacity_kg"
                    ],

                "payload_margin_kg":
                    alternative[
                        "payload_margin_kg"
                    ],

                "payload_utilization":
                    alternative[
                        "payload_utilization"
                    ],

                "reusable": alternative[
                    "reusable"
                ],

                "reasons":
                    alternative_decision[
                        "reasons"
                    ],

                "warnings":
                    alternative_decision[
                        "warnings"
                    ],
            }
        )

    logger.info(
        f"Alternative Vehicles: "
        f"{len(alternatives)}"
    )

    # ------------------------------------------------
    # Final Log
    # ------------------------------------------------

    logger.info("=" * 70)

    # ------------------------------------------------
    # Response
    # ------------------------------------------------

    return {

        # --------------------------------------------
        # Mission
        # --------------------------------------------

        "mission_type": mission_type,

        "payload_mass_kg": payload_mass,

        "budget": budget,

        "target_orbit": orbit,

        # --------------------------------------------
        # Recommended Vehicle
        # --------------------------------------------

        "recommended_vehicle":
            rocket["vehicle"],

        "provider":
            rocket["provider"],

        "country":
            rocket["country"],

        "vehicle_score":
            rocket["score"],

        "estimated_cost_usd":
            int(
                rocket["launch_cost_usd"]
            ),

        "reliability":
            float(
                rocket["reliability"]
            ),

        "payload_capacity_kg":
            rocket[
                "payload_capacity_kg"
            ],

        "payload_margin_kg":
            rocket[
                "payload_margin_kg"
            ],

        "payload_utilization":
            rocket[
                "payload_utilization"
            ],

        "reusable":
            rocket["reusable"],

        # --------------------------------------------
        # Explainable Recommendation
        # --------------------------------------------

        "recommendation":
            decision,

        "recommendation_reasons":
            decision["reasons"],

        "recommendation_warnings":
            decision["warnings"],

        "score_breakdown":
            rocket[
                "score_breakdown"
            ],

        # --------------------------------------------
        # Alternatives
        # --------------------------------------------

        "alternatives":
            alternatives,

        # --------------------------------------------
        # Launch Site
        # --------------------------------------------

        "launch_site":
            site["name"],

        "latitude":
            float(
                site["latitude"]
            ),

        "longitude":
            float(
                site["longitude"]
            ),

        "launch_site_country":
            site["country"],

        # --------------------------------------------
        # Weather
        # --------------------------------------------

        "weather":
            weather["weather"],

        "launch_allowed":
            weather[
                "launch_allowed"
            ],

        # --------------------------------------------
        # Mission Score
        # --------------------------------------------

        "mission_score":
            scores[
                "mission_score"
            ],

        "budget_score":
            scores[
                "budget_score"
            ],

        "reliability_score":
            scores[
                "reliability_score"
            ],

        "weather_score":
            scores[
                "weather_score"
            ],

        # --------------------------------------------
        # Status
        # --------------------------------------------

        "status":
            "Mission plan generated successfully 🚀",
    }
