import { latLonToVector3 } from "./coordinates";
import type { LaunchCoordinates, LaunchPhase, Vector3 } from "../types/simulation";

const VERTICAL_ASCENT_END = 10;
const STAGE_SEPARATION_TIME = 30;
const SECOND_STAGE_IGNITION_TIME = 33;
const ORBIT_INSERTION_TIME = 60;
const SATELLITE_DEPLOYMENT_TIME = 90;
const MISSION_COMPLETE_TIME = 120;

export interface RocketFlightState {
    altitude: number;
    velocity: number;
    stage: number;
    phase: LaunchPhase;
    position: Vector3;
    rotation: Vector3;
    boosterPosition: Vector3;
    boosterRotation: Vector3;
    engineIntensity: number;
    exhaustIntensity: number;
    smokeIntensity: number;
}

function normalize(vector: Vector3): Vector3 {
    const length = Math.hypot(vector[0], vector[1], vector[2]);

    return length === 0
        ? [1, 0, 0]
        : [vector[0] / length, vector[1] / length, vector[2] / length];
}

function smoothstep(value: number): number {
    const clamped = Math.min(Math.max(value, 0), 1);

    return clamped * clamped * (3 - 2 * clamped);
}

function getVelocity(missionTime: number): number {
    if (missionTime <= STAGE_SEPARATION_TIME) {
        return 0.04 + missionTime * 0.07;
    }

    const stageOneVelocity = 0.04 + STAGE_SEPARATION_TIME * 0.07;

    if (missionTime <= SECOND_STAGE_IGNITION_TIME) {
        return stageOneVelocity * (1 - (missionTime - STAGE_SEPARATION_TIME) / 6);
    }

    return Math.min(
        stageOneVelocity + (missionTime - SECOND_STAGE_IGNITION_TIME) * 0.095,
        7.8
    );
}

function getAltitude(missionTime: number): number {
    const stageOneTime = Math.min(missionTime, STAGE_SEPARATION_TIME);
    const stageOneAltitude =
        0.04 * stageOneTime + 0.035 * stageOneTime * stageOneTime;

    if (missionTime <= STAGE_SEPARATION_TIME) {
        return stageOneAltitude;
    }

    const coastTime = Math.min(
        Math.max(missionTime - STAGE_SEPARATION_TIME, 0),
        SECOND_STAGE_IGNITION_TIME - STAGE_SEPARATION_TIME
    );
    const coastAltitude = stageOneAltitude + 1.2 * coastTime;

    if (missionTime <= SECOND_STAGE_IGNITION_TIME) {
        return coastAltitude;
    }

    const stageTwoTime = missionTime - SECOND_STAGE_IGNITION_TIME;

    return coastAltitude + 1.2 * stageTwoTime + 0.0475 * stageTwoTime * stageTwoTime;
}

function getPhase(missionTime: number): LaunchPhase {
    if (missionTime < 2) return "LIFTOFF";
    if (missionTime < VERTICAL_ASCENT_END) return "VERTICAL_ASCENT";
    if (missionTime < STAGE_SEPARATION_TIME) return "GRAVITY_TURN";
    if (missionTime < SECOND_STAGE_IGNITION_TIME) return "STAGE_SEPARATION";
    if (missionTime < ORBIT_INSERTION_TIME) return "SECOND_STAGE_IGNITION";
    if (missionTime < SATELLITE_DEPLOYMENT_TIME) return "ORBIT_INSERTION";
    if (missionTime < MISSION_COMPLETE_TIME) return "SATELLITE_DEPLOYMENT";

    return "MISSION_COMPLETE";
}

export function calculateRocketFlight(
    missionTime: number,
    coordinates: LaunchCoordinates
): RocketFlightState {
    const phase = getPhase(missionTime);
    const altitude = getAltitude(missionTime);
    const velocity = getVelocity(missionTime);
    const stage = missionTime >= STAGE_SEPARATION_TIME ? 2 : 1;
    const start = latLonToVector3(coordinates.latitude, coordinates.longitude, 1.08);
    const radial = normalize(start);
    const tangent = normalize([-radial[2], 0, radial[0]]);
    const turnProgress = smoothstep(
        (missionTime - VERTICAL_ASCENT_END) /
            (SATELLITE_DEPLOYMENT_TIME - VERTICAL_ASCENT_END)
    );
    const flightDirection = normalize([
        radial[0] * (1 - turnProgress) + tangent[0] * turnProgress,
        radial[1] * (1 - turnProgress) + tangent[1] * turnProgress,
        radial[2] * (1 - turnProgress) + tangent[2] * turnProgress,
    ]);
    const visualRadius = 1.08 + Math.min(altitude / 170, 1.5);
    const separationTime = Math.max(
        missionTime - STAGE_SEPARATION_TIME,
        0
    );
    const engineActive =
        phase !== "STAGE_SEPARATION" && phase !== "MISSION_COMPLETE";
    const ignitionRamp = Math.min(
        Math.max((missionTime - SECOND_STAGE_IGNITION_TIME) / 1.5, 0),
        1
    );
    const engineIntensity = engineActive
        ? phase === "SECOND_STAGE_IGNITION"
            ? ignitionRamp
            : 1
        : 0;

    return {
        altitude,
        velocity,
        stage,
        phase,
        position: [
            flightDirection[0] * visualRadius,
            flightDirection[1] * visualRadius,
            flightDirection[2] * visualRadius,
        ],
        rotation: [
            Math.asin(-flightDirection[1]),
            Math.atan2(flightDirection[0], flightDirection[2]),
            0,
        ],
        boosterPosition:
            stage === 1
                ? [0, 0, 0]
                : [
                    -separationTime * 0.25,
                    -separationTime * 0.6,
                    Math.sin(separationTime * 2) * 0.08,
                ],
        boosterRotation:
            stage === 1
                ? [0, 0, 0]
                : [separationTime * 1.5, separationTime * 0.2, separationTime * 2],
        engineIntensity,
        exhaustIntensity: engineIntensity * Math.min(1 + velocity / 8, 1.8),
        smokeIntensity:
            engineIntensity * Math.max(0, 1 - missionTime / ORBIT_INSERTION_TIME),
    };
}
