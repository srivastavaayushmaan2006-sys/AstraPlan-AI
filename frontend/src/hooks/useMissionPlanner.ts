import { useCallback, useState } from "react";

import { planMission } from "../services/missionService";
import type { MissionResponse, MissionType } from "../types/mission";

interface UseMissionPlannerOptions {
    onMissionGenerated: (mission: MissionResponse) => void;
}

export default function useMissionPlanner({
    onMissionGenerated,
}: UseMissionPlannerOptions) {
    const [missionType, setMissionType] = useState<MissionType>(
        "Earth Observation"
    );
    const [payloadMass, setPayloadMass] = useState(400);
    const [budget, setBudget] = useState(100000000);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const generateMission = useCallback(async () => {
        setIsSubmitting(true);
        setError(null);

        try {
            const mission = await planMission({
                mission_type: missionType,
                payload_mass: payloadMass,
                budget,
            });

            onMissionGenerated(mission);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Mission generation failed.";

            console.error(error);
            setError(message);
        } finally {
            setIsSubmitting(false);
        }
    }, [budget, missionType, onMissionGenerated, payloadMass]);

    return {
        missionType,
        setMissionType,
        payloadMass,
        setPayloadMass,
        budget,
        setBudget,
        isSubmitting,
        error,
        generateMission,
    };
}
