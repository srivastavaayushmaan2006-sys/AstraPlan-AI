import type { Vector3 } from "../types/simulation";

const FAIRING_OPEN_TIME = 90;
const EJECTION_TIME = 93;
const PANEL_DEPLOYMENT_TIME = 96;
const ORBIT_START_TIME = 102;

export interface SatelliteDeploymentState {
    fairingOpen: number;
    satelliteEjection: number;
    solarPanelDeployment: number;
    satelliteOrbitProgress: number;
    orbitTrailOpacity: number;
    satellitePosition: Vector3;
    satelliteRotation: Vector3;
    satelliteDeployed: boolean;
}

function smoothstep(value: number): number {
    const clamped = Math.min(Math.max(value, 0), 1);

    return clamped * clamped * (3 - 2 * clamped);
}

function lerpVector(from: Vector3, to: Vector3, amount: number): Vector3 {
    return [
        from[0] + (to[0] - from[0]) * amount,
        from[1] + (to[1] - from[1]) * amount,
        from[2] + (to[2] - from[2]) * amount,
    ];
}

export function calculateSatelliteDeployment(
    missionTime: number,
    rocketPosition: Vector3
): SatelliteDeploymentState {
    const fairingOpen = smoothstep((missionTime - FAIRING_OPEN_TIME) / 3);
    const satelliteEjection = smoothstep((missionTime - EJECTION_TIME) / 3);
    const solarPanelDeployment = smoothstep(
        (missionTime - PANEL_DEPLOYMENT_TIME) / 6
    );
    const satelliteOrbitProgress = smoothstep(
        (missionTime - ORBIT_START_TIME) / 12
    );
    const orbitAngle = Math.max(missionTime - ORBIT_START_TIME, 0) * 0.4;
    const orbitPosition: Vector3 = [
        Math.cos(orbitAngle) * 1.45,
        0,
        Math.sin(orbitAngle) * 1.45,
    ];
    const ejectionPosition = lerpVector(
        rocketPosition,
        orbitPosition,
        satelliteEjection
    );
    const satellitePosition = lerpVector(
        ejectionPosition,
        orbitPosition,
        satelliteOrbitProgress
    );

    return {
        fairingOpen,
        satelliteEjection,
        solarPanelDeployment,
        satelliteOrbitProgress,
        orbitTrailOpacity: satelliteOrbitProgress * 0.8,
        satellitePosition,
        satelliteRotation: [
            solarPanelDeployment * 0.2,
            Math.max(missionTime - EJECTION_TIME, 0) * 1.2,
            0,
        ],
        satelliteDeployed: satelliteEjection >= 1,
    };
}
