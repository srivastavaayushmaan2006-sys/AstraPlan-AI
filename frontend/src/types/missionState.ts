export const MissionState = {
    IDLE: "IDLE",
    COUNTDOWN: "COUNTDOWN",
    IGNITION: "IGNITION",
    LIFTOFF: "LIFTOFF",
    GRAVITY_TURN: "GRAVITY_TURN",
    ORBIT_INSERTION: "ORBIT_INSERTION",
    PAYLOAD_DEPLOYED: "PAYLOAD_DEPLOYED",
    COMPLETE: "COMPLETE",
} as const;

export type MissionState =
    typeof MissionState[keyof typeof MissionState];