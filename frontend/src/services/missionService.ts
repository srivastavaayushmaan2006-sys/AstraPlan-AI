import apiClient from "./apiClient";

import {
    isMissionErrorResponse,
    type MissionErrorResponse,
    type MissionPlanRequest,
    type MissionResponse,
} from "../types/mission";


export async function planMission(
    request: MissionPlanRequest
): Promise<MissionResponse> {

    const response = await apiClient.post<
        MissionResponse | MissionErrorResponse
    >(
        "/mission/plan",
        request
    );


    if (isMissionErrorResponse(response.data)) {
        throw new Error(
            response.data.errors.join(" ")
        );
    }


    return response.data;
}