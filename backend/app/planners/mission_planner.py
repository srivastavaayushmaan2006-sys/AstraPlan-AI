from app.services.launch_vehicle_service import LaunchVehicleService

vehicle_service = LaunchVehicleService()


def generate_plan(
    mission_type: str,
    payload_mass: float,
    orbit: str,
):

    rocket = vehicle_service.recommend(
        payload_mass,
        orbit,
    )

    if rocket is None:
        return {
            "error": "No launch vehicle found."
        }

    return {
        "mission_type": mission_type,
        "payload_mass_kg": payload_mass,
        "target_orbit": orbit,
        "recommended_vehicle": rocket["name"],
        "provider": rocket["provider"],
        "estimated_cost_usd": int(rocket["launch_cost_usd"]),
        "reliability": float(rocket["reliability"]),
        "status": "Mission plan generated"
    }