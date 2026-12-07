export type MissionType =
    | "Earth Observation"
    | "Communication"
    | "Navigation";


export interface MissionPlanRequest {
    mission_type: MissionType;
    payload_mass: number;
    budget: number;
    target_altitude_km?: number;
    inclination_deg?: number;
    eccentricity?: number;
    mission_duration_days?: number;
    preferred_provider?: string;
}


export interface ScoreBreakdown {
    payload: number;
    orbit: number;
    reliability: number;
    cost: number;
    reusability: number;
}


export interface MissionAlternative {
    vehicle: string;
    provider: string;
    country: string;

    score: number;
    reliability: number;

    launch_cost_usd: number;

    payload_capacity_kg: number;
    payload_margin_kg: number;
    payload_utilization: number;

    reusable: string;

    reasons: string[];
    warnings: string[];
}


export interface MissionResponse {
    archive_id?: string;
    created_at?: string;

    // -----------------------------------------
    // Mission
    // -----------------------------------------

    mission_type: string;

    payload_mass_kg: number;

    budget: number;

    target_orbit: string;


    // -----------------------------------------
    // Recommended Vehicle
    // -----------------------------------------

    recommended_vehicle: string;

    provider: string;

    country: string;

    vehicle_score: number;

    estimated_cost_usd: number;

    reliability: number;

    payload_capacity_kg: number;

    payload_margin_kg: number;

    payload_utilization: number;

    reusable: string;


    // -----------------------------------------
    // Explainable Recommendation
    // -----------------------------------------

    recommendation_reasons: string[];
    recommendation_warnings: string[];

    score_breakdown: ScoreBreakdown;


    // -----------------------------------------
    // Alternative Vehicles
    // -----------------------------------------

    alternatives: MissionAlternative[];


    // -----------------------------------------
    // Launch Site
    // -----------------------------------------

    launch_site: string;

    latitude: number;

    longitude: number;

    launch_site_country: string;


    // -----------------------------------------
    // Weather
    // -----------------------------------------

    weather: string;

    launch_allowed: boolean;


    // -----------------------------------------
    // Mission Score
    // -----------------------------------------

    mission_score: number;

    budget_score: number;

    reliability_score: number;

    weather_score: number;


    // -----------------------------------------
    // Status
    // -----------------------------------------

    status: string;
}


export interface MissionErrorResponse {
    status: string;
    errors: string[];
}


export function isMissionErrorResponse(
    response: MissionResponse | MissionErrorResponse
): response is MissionErrorResponse {

    return "errors" in response;
}
