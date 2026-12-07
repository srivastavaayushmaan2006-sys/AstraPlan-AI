import axios from "axios";
import apiClient from "./apiClient";
import type { MissionResponse } from "../types/mission";

export type ReportPayload = {
    mission_type: string;
    target_orbit: string;
    recommended_vehicle: string;
    payload_mass_kg?: number;
    budget?: number;
    provider?: string;
    country?: string;
    vehicle_score?: number;
    estimated_cost_usd?: number;
    reliability?: number;
    payload_capacity_kg?: number;
    payload_margin_kg?: number;
    payload_utilization?: number;
    reusable?: string;
    launch_site_country?: string;
    launch_site?: string;
    weather?: string;
    launch_allowed?: boolean;
    mission_score?: number;
    budget_score?: number;
    reliability_score?: number;
    weather_score?: number;
    recommendation_reasons: string[];
    recommendation_warnings: string[];
    score_breakdown: MissionResponse["score_breakdown"];
    alternatives: MissionResponse["alternatives"];
};

function requiredFinite(value: number, field: string, min: number, max: number): number {
    if (!Number.isFinite(value) || value < min || value > max) {
        throw new Error(`${field} is unavailable or outside the supported range.`);
    }
    return value;
}

function requiredText(value: string, field: string): string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(`${field} is unavailable; generate a complete mission before creating a report.`);
    }
    return value;
}

function requiredTextList(values: string[], field: string): string[] {
    if (!Array.isArray(values) || values.length > 20 || values.some((value) => typeof value !== "string" || !value.trim() || value.length > 500)) {
        throw new Error(`${field} is unavailable or contains an invalid entry.`);
    }
    return values;
}

export function buildReportPayload(mission: MissionResponse): ReportPayload {
    const payload: ReportPayload = {
        mission_type: requiredText(mission.mission_type, "Mission type"),
        target_orbit: requiredText(mission.target_orbit, "Target orbit"),
        recommended_vehicle: requiredText(mission.recommended_vehicle, "Recommended vehicle"),
        payload_mass_kg: requiredFinite(mission.payload_mass_kg, "Payload mass", 0, 1_000_000),
        budget: requiredFinite(mission.budget, "Budget", 0, 1e15),
        provider: requiredText(mission.provider, "Launch provider"),
        country: requiredText(mission.country, "Vehicle country"),
        vehicle_score: requiredFinite(mission.vehicle_score, "Vehicle score", 0, 105),
        estimated_cost_usd: requiredFinite(mission.estimated_cost_usd, "Estimated cost", 0, 1e15),
        reliability: requiredFinite(mission.reliability, "Reliability", 0, 1),
        payload_capacity_kg: requiredFinite(mission.payload_capacity_kg, "Payload capacity", 0, 1_000_000),
        payload_margin_kg: requiredFinite(mission.payload_margin_kg, "Payload margin", -1_000_000, 1_000_000),
        payload_utilization: requiredFinite(mission.payload_utilization, "Payload utilization", 0, 1),
        reusable: requiredText(mission.reusable, "Reusability"),
        launch_site_country: requiredText(mission.launch_site_country, "Launch site country"),
        launch_site: requiredText(mission.launch_site, "Launch site"),
        weather: requiredText(mission.weather, "Weather assessment"),
        launch_allowed: mission.launch_allowed,
        mission_score: requiredFinite(mission.mission_score, "Mission score", 0, 100),
        budget_score: requiredFinite(mission.budget_score, "Budget score", 0, 100),
        reliability_score: requiredFinite(mission.reliability_score, "Reliability score", 0, 100),
        weather_score: requiredFinite(mission.weather_score, "Weather score", 0, 100),
        recommendation_reasons: requiredTextList(mission.recommendation_reasons, "Recommendation reasons"),
        recommendation_warnings: requiredTextList(mission.recommendation_warnings, "Recommendation warnings"),
        score_breakdown: mission.score_breakdown,
        alternatives: mission.alternatives,
    };

    if (![payload.score_breakdown.payload, payload.score_breakdown.orbit, payload.score_breakdown.reliability, payload.score_breakdown.cost, payload.score_breakdown.reusability].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)) {
        throw new Error("Score breakdown contains an unavailable numeric value.");
    }

    for (const alternative of payload.alternatives) {
        requiredText(alternative.vehicle, "Alternative vehicle");
        requiredText(alternative.provider, "Alternative provider");
        requiredText(alternative.country, "Alternative country");
        requiredText(alternative.reusable, "Alternative reusability");
        requiredTextList(alternative.reasons, "Alternative reasons");
        requiredTextList(alternative.warnings, "Alternative warnings");
        requiredFinite(alternative.score, "Alternative score", 0, 105);
        requiredFinite(alternative.reliability, "Alternative reliability", 0, 1);
        requiredFinite(alternative.launch_cost_usd, "Alternative launch cost", 0, 1e15);
        requiredFinite(alternative.payload_capacity_kg, "Alternative payload capacity", 0, 1_000_000);
        requiredFinite(alternative.payload_margin_kg, "Alternative payload margin", -1_000_000, 1_000_000);
        requiredFinite(alternative.payload_utilization, "Alternative payload utilization", 0, 1);
    }

    return payload;
}

type ValidationDetail = { loc?: Array<string | number>; msg?: string };

async function readErrorData(data: unknown): Promise<unknown> {
    if (data instanceof Blob) {
        const text = await data.text();
        try { return JSON.parse(text); } catch { return text; }
    }
    return data;
}

export async function formatReportError(error: unknown): Promise<string> {
    if (axios.isAxiosError(error)) {
        const data = await readErrorData(error.response?.data);
        if (error.response?.status === 422 && typeof data === "object" && data !== null && "detail" in data) {
            const details = (data as { detail: unknown }).detail;
            if (Array.isArray(details)) {
                const messages = details.map((item: ValidationDetail) => {
                    const field = item.loc?.filter((part) => part !== "body").join(".") || "request";
                    return `${field}: ${item.msg ?? "invalid value"}`;
                });
                if (messages.length) return `Report request validation failed: ${messages.join("; ")}`;
            }
        }
        if (typeof data === "object" && data !== null && "detail" in data && typeof data.detail === "string") {
            return `Report request failed: ${data.detail}`;
        }
        if (error.message) return `Report request failed: ${error.message}`;
    }
    return error instanceof Error ? error.message : "The report could not be generated. Please try again.";
}

export async function downloadMissionReport(mission: MissionResponse): Promise<void> {
    const response = await apiClient.post<Blob>("/report/generate", buildReportPayload(mission), {
        responseType: "blob",
    });
    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "astraplan-mission-report.pdf";
    anchor.click();
    URL.revokeObjectURL(url);
}
