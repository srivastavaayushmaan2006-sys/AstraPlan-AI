import type { MissionAlternative, MissionResponse, ScoreBreakdown } from "../types/mission";

export const HISTORY_KEY = "astraplan:mission-history";
const ARCHIVE_FORMAT = "astraplan-mission-archive";
const ARCHIVE_VERSION = 1;
const MAX_ARCHIVE_RECORDS = 50;
let storageWarning: string | null = null;

export function getStorageWarning(): string | null { return storageWarning; }
function setStorageWarning(message: string | null): void { storageWarning = message; }

function getStorage(): Storage | null {
    try {
        if (typeof window === "undefined" || !window.localStorage) {
            setStorageWarning("Browser storage is unavailable; mission history will remain in memory only."); return null;
        }
        return window.localStorage;
    } catch { setStorageWarning("Browser storage is blocked; mission history will remain in memory only."); return null; }
}

function readStored(): string | null {
    try { return getStorage()?.getItem(HISTORY_KEY) ?? null; }
    catch { setStorageWarning("Mission history could not be read; the current session remains available in memory."); return null; }
}

function persist(missions: MissionResponse[]): void {
    try { getStorage()?.setItem(HISTORY_KEY, JSON.stringify(missions)); }
    catch (error) {
        const quota = error instanceof DOMException && (error.name === "QuotaExceededError" || error.code === 22);
        setStorageWarning(quota ? "Browser storage quota was exceeded; this mission remains available in memory but was not archived." : "Mission history could not be saved; this mission remains available in memory.");
    }
}

export function loadMissions(): MissionResponse[] {
    const raw = readStored(); if (!raw) return [];
    try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error("stored archive is not an array");
        const valid = parsed.filter(isMission).map(withArchiveMetadata);
        if (valid.length !== parsed.length) setStorageWarning("Some corrupted mission records were ignored while loading the archive.");
        return valid.slice(0, MAX_ARCHIVE_RECORDS);
    } catch { setStorageWarning("Stored mission history is corrupted; it was ignored for this session."); return []; }
}

export function saveMission(mission: MissionResponse): MissionResponse[] {
    const saved = withArchiveMetadata(mission);
    const next = [saved, ...loadMissions().filter((item) => item.archive_id !== saved.archive_id)].slice(0, MAX_ARCHIVE_RECORDS);
    persist(next); return next;
}

export function removeMission(id: string): MissionResponse[] { const next = loadMissions().filter((item) => item.archive_id !== id); persist(next); return next; }

export function clearMissions(): MissionResponse[] {
    try { getStorage()?.removeItem(HISTORY_KEY); }
    catch { setStorageWarning("Mission history could not be cleared from browser storage; the current view was cleared only in memory."); }
    return [];
}

export function exportMissions(missions = loadMissions()): string {
    return JSON.stringify({ format: ARCHIVE_FORMAT, version: ARCHIVE_VERSION, exported_at: new Date().toISOString(), missions }, null, 2);
}

export function importMissions(raw: string): MissionResponse[] {
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { throw new Error("The selected archive is not valid JSON."); }
    let candidates: unknown;
    if (Array.isArray(parsed)) candidates = parsed;
    else if (isRecord(parsed) && "missions" in parsed) {
        if (parsed.format !== ARCHIVE_FORMAT) throw new Error("This file is not an AstraPlan mission archive.");
        if (parsed.version !== ARCHIVE_VERSION) throw new Error(`Unsupported archive version: ${String(parsed.version)}.`);
        candidates = parsed.missions;
    } else throw new Error("The selected file does not contain an AstraPlan mission archive.");
    if (!Array.isArray(candidates)) throw new Error("Archive missions must be an array.");
    if (candidates.length > MAX_ARCHIVE_RECORDS) throw new Error(`Archive contains more than ${MAX_ARCHIVE_RECORDS} missions.`);
    const errors = candidates.flatMap((candidate, index) => validateMission(candidate).map((error) => `Record ${index + 1}: ${error}`));
    if (errors.length) throw new Error(`Archive validation failed. ${errors.slice(0, 5).join("; ")}`);
    const merged = [...(candidates as MissionResponse[]).map(withArchiveMetadata), ...loadMissions()];
    const unique = merged.filter((item, index, all) => all.findIndex((candidate) => candidate.archive_id === item.archive_id) === index).slice(0, MAX_ARCHIVE_RECORDS);
    persist(unique); return unique;
}

function isRecord(value: unknown): value is Record<string, unknown> { return Boolean(value && typeof value === "object" && !Array.isArray(value)); }
function isFiniteNumber(value: unknown, min = -Infinity, max = Infinity): value is number { return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max; }

function validateMission(value: unknown): string[] {
    if (!isRecord(value)) return ["must be an object"];
    const errors: string[] = [];
    const strings = ["mission_type", "target_orbit", "recommended_vehicle", "provider", "country", "reusable", "launch_site", "weather", "launch_site_country", "status"];
    for (const field of strings) if (typeof value[field] !== "string" || !value[field].trim()) errors.push(`${field} must be a non-empty string`);
    const numbers: Array<[string, number, number]> = [["payload_mass_kg", 0, 1e6], ["budget", 0, 1e15], ["vehicle_score", 0, 105], ["estimated_cost_usd", 0, 1e15], ["reliability", 0, 1], ["payload_capacity_kg", 0, 1e6], ["payload_margin_kg", -1e6, 1e6], ["payload_utilization", 0, 1], ["latitude", -90, 90], ["longitude", -180, 180], ["mission_score", 0, 100], ["budget_score", 0, 100], ["reliability_score", 0, 100], ["weather_score", 0, 100]];
    for (const [field, min, max] of numbers) if (!isFiniteNumber(value[field], min, max)) errors.push(`${field} must be a finite number between ${min} and ${max}`);
    if (!Array.isArray(value.recommendation_reasons) || value.recommendation_reasons.length > 20 || value.recommendation_reasons.some((item) => typeof item !== "string" || !item.trim() || item.length > 500)) errors.push("recommendation_reasons is invalid");
    if (!Array.isArray(value.recommendation_warnings) || value.recommendation_warnings.length > 20 || value.recommendation_warnings.some((item) => typeof item !== "string" || !item.trim() || item.length > 500)) errors.push("recommendation_warnings is invalid");
    if (!isScoreBreakdown(value.score_breakdown)) errors.push("score_breakdown is invalid");
    if (!Array.isArray(value.alternatives) || value.alternatives.length > 20 || value.alternatives.some((item) => !isAlternative(item))) errors.push("alternatives contains an invalid record");
    if (value.archive_id !== undefined && (typeof value.archive_id !== "string" || value.archive_id.length > 160)) errors.push("archive_id is invalid");
    if (value.created_at !== undefined && (typeof value.created_at !== "string" || value.created_at.length > 80)) errors.push("created_at is invalid");
    return errors;
}

function isScoreBreakdown(value: unknown): value is ScoreBreakdown { return isRecord(value) && ["payload", "orbit", "reliability", "cost", "reusability"].every((field) => isFiniteNumber(value[field], 0, 100)); }
function isAlternative(value: unknown): value is MissionAlternative {
    if (!isRecord(value) || ["vehicle", "provider", "country", "reusable"].some((field) => typeof value[field] !== "string" || !value[field].trim())) return false;
    if (!["score", "reliability", "launch_cost_usd", "payload_capacity_kg", "payload_margin_kg", "payload_utilization"].every((field) => isFiniteNumber(value[field], field === "payload_margin_kg" ? -1e6 : 0, field === "payload_utilization" || field === "reliability" ? 1 : field === "score" ? 105 : field === "payload_capacity_kg" ? 1e6 : 1e15))) return false;
    return ["reasons", "warnings"].every((field) => Array.isArray(value[field]) && value[field].length <= 20 && value[field].every((item) => typeof item === "string" && Boolean(item.trim()) && item.length <= 500));
}
function isMission(value: unknown): value is MissionResponse { return validateMission(value).length === 0; }
function withArchiveMetadata(mission: MissionResponse): MissionResponse { return { ...mission, archive_id: mission.archive_id ?? `${mission.mission_type}-${mission.recommended_vehicle}-${mission.mission_score}-${mission.payload_mass_kg}`, created_at: mission.created_at ?? new Date().toISOString() }; }
export function missionDate(index: number): string { return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(Date.now() - index * 86400000); }
