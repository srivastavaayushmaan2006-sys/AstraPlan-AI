import type { MissionResponse } from "../types/mission";

export const HISTORY_KEY = "astraplan:mission-history";

export function loadMissions(): MissionResponse[] {
    try {
        const value = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
        return Array.isArray(value) ? value as MissionResponse[] : [];
    } catch { return []; }
}

export function saveMission(mission: MissionResponse): MissionResponse[] {
    const next = [mission, ...loadMissions().filter((item) => item !== mission)].slice(0, 20);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
}

export function missionDate(index: number): string {
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(Date.now() - index * 86400000);
}
