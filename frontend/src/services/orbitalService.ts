import apiClient from "./apiClient";
import axios from "axios";

export interface OrbitalMetadata { method: string; units: Record<string, string>; assumptions: string[]; warnings: string[]; }
export interface OrbitalCalculation { altitude_km: number; radius_km: number; semi_major_axis_km: number; eccentricity: number; inclination_deg: number; periapsis_altitude_km: number; apoapsis_altitude_km: number; velocity_km_s: number; circular_velocity_km_s: number; escape_velocity_km_s: number; orbital_period_s: number; orbital_period_min: number; specific_orbital_energy_km2_s2: number; }
export interface PropagationResult { radius_m: number; radius_km: number; period_s: number; period_min: number; true_anomaly_deg: number; eccentric_anomaly_deg: number; position_km: [number, number, number]; velocity_km_s: number; specific_orbital_energy_km2_s2: number; inclination_deg: number; }
export interface HohmannResult { initial_altitude_km: number; target_altitude_km: number; transfer_semi_major_axis_km: number; delta_v_1_km_s: number; delta_v_2_km_s: number; total_delta_v_km_s: number; transfer_time_s: number; }
interface Envelope<T> { data: T; metadata: OrbitalMetadata; }

export function describeApiError(error: unknown, fallback: string): string {
    if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : fallback;
    const detail = error.response?.data?.detail;
    if (Array.isArray(detail)) {
        const messages = detail.map((item) => typeof item === "object" && item !== null && "msg" in item ? String(item.msg) : String(item)).filter(Boolean);
        if (messages.length) return messages.join("; ");
    }
    if (typeof detail === "string" && detail) return detail;
    if (error.response?.status === 422) return "The backend rejected the orbital inputs. Check the values and try again.";
    if (!error.response) return "The orbital API is unavailable. Start the FastAPI backend and try again.";
    return fallback;
}

export async function calculateOrbit(input: { altitude_km: number; eccentricity: number; inclination_deg: number }): Promise<Envelope<OrbitalCalculation>> {
    const { data } = await apiClient.post<Envelope<OrbitalCalculation>>("/orbit/calculate", input); return data;
}
export async function propagateOrbit(input: { altitude_km: number; eccentricity: number; initial_true_anomaly_deg: number; elapsed_s: number; inclination_deg: number }): Promise<Envelope<PropagationResult>> {
    const { data } = await apiClient.post<Envelope<PropagationResult>>("/orbit/propagate", input); return data;
}
export async function calculateHohmann(input: { initial_altitude_km: number; target_altitude_km: number }): Promise<Envelope<HohmannResult>> {
    const { data } = await apiClient.post<Envelope<HohmannResult>>("/orbit/hohmann", input); return data;
}
