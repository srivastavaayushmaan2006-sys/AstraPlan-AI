export type Vector3 = [number, number, number];

export interface MissionSimulationState {
    missionTime: number;
    countdown: number;
    stage: number;
    altitude: number;
    velocity: number;
    fuel: number;
    rocketPosition: Vector3;
    rocketRotation: Vector3;
    orbitInsertion: boolean;
    satelliteDeployed: boolean;
    fairingOpen: number;
    satelliteEjection: number;
    solarPanelDeployment: number;
    satelliteOrbitProgress: number;
    orbitTrailOpacity: number;
    status: string;
    missionCompleted: boolean;
    launchPhase: LaunchPhase;
    isLaunching: boolean;
    engineIntensity: number;
    exhaustIntensity: number;
    smokeIntensity: number;
    earthRotation: number;
    cameraPosition: Vector3;
    cameraTarget: Vector3;
    satellitePosition: Vector3;
    satelliteRotation: Vector3;
    boosterPosition: Vector3;
    boosterRotation: Vector3;
    flameScale: Vector3;
}

export type LaunchPhase =
    | "READY"
    | "COUNTDOWN"
    | "LIFTOFF"
    | "VERTICAL_ASCENT"
    | "GRAVITY_TURN"
    | "STAGE_SEPARATION"
    | "SECOND_STAGE_IGNITION"
    | "ORBIT_INSERTION"
    | "SATELLITE_DEPLOYMENT"
    | "MISSION_COMPLETE";

export interface LaunchCoordinates {
    latitude: number;
    longitude: number;
}
