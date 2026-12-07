import apiClient from "./apiClient";
import type { MissionResponse } from "../types/mission";

export async function downloadMissionReport(mission: MissionResponse): Promise<void> {
    const response = await apiClient.post<Blob>("/report/generate", mission, {
        responseType: "blob",
    });
    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "astraplan-mission-report.pdf";
    anchor.click();
    URL.revokeObjectURL(url);
}
