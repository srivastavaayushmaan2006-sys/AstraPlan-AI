import { useCallback, useEffect, useRef, useState } from "react";

import { calculateRocketFlight } from "../utils/rocketFlight";
import { calculateSatelliteDeployment } from "../utils/satelliteDeployment";
import type {
    LaunchCoordinates,
    MissionSimulationState,
    Vector3,
} from "../types/simulation";

const COUNTDOWN_SECONDS = 3;
const MISSION_COMPLETE_TIME = 120;
const ORBIT_INSERTION_TIME = 60;

const defaultPosition: Vector3 = [0, -1.05, 0];

function createIdleState(): MissionSimulationState {
    return {
        missionTime: 0,
        countdown: 0,
        stage: 1,
        altitude: 0,
        velocity: 0,
        fuel: 100,
        rocketPosition: defaultPosition,
        rocketRotation: [0, 0, 0],
        orbitInsertion: false,
        satelliteDeployed: false,
        fairingOpen: 0,
        satelliteEjection: 0,
        solarPanelDeployment: 0,
        satelliteOrbitProgress: 0,
        orbitTrailOpacity: 0,
        status: "READY",
        missionCompleted: false,
        launchPhase: "READY",
        isLaunching: false,
        engineIntensity: 0,
        exhaustIntensity: 0,
        smokeIntensity: 0,
        earthRotation: 0,
        cameraPosition: [0, 0, 3],
        cameraTarget: [0, 0, 0],
        satellitePosition: [0, 0, 0],
        satelliteRotation: [0, 0, 0],
        boosterPosition: [0, 0, 0],
        boosterRotation: [0, 0, 0],
        flameScale: [1, 1, 1],
    };
}

function createSimulationState(
    elapsedSeconds: number,
    coordinates: LaunchCoordinates
): MissionSimulationState {
    const earthRotation = elapsedSeconds * 0.12;
    const initialFlight = calculateRocketFlight(0, coordinates);

    if (elapsedSeconds < COUNTDOWN_SECONDS) {
        return {
            ...createIdleState(),
            countdown: Math.ceil(COUNTDOWN_SECONDS - elapsedSeconds),
            status: "COUNTDOWN",
            launchPhase: "COUNTDOWN",
            earthRotation,
            rocketPosition: initialFlight.position,
            rocketRotation: initialFlight.rotation,
            cameraTarget: initialFlight.position,
        };
    }

    const missionTime = elapsedSeconds - COUNTDOWN_SECONDS;
    const flight = calculateRocketFlight(missionTime, coordinates);
    const deployment = calculateSatelliteDeployment(
        missionTime,
        flight.position
    );
    const orbitInsertion = missionTime >= ORBIT_INSERTION_TIME;
    const missionCompleted = missionTime >= MISSION_COMPLETE_TIME;
    const flamePulse = 1 + Math.sin(missionTime * 30) * 0.2;
    const flameStretch = 1.7 + Math.sin(missionTime * 18) * 0.35;
    const cameraDistance = missionTime < 12 ? 0.65 : 0.95;
    const cameraTarget =
        missionTime >= 90 ? deployment.satellitePosition : flight.position;
    const cameraPosition: Vector3 =
        missionTime >= 90
            ? [
                deployment.satellitePosition[0] + 0.6,
                deployment.satellitePosition[1] + 0.35,
                deployment.satellitePosition[2] + 0.6,
            ]
            : [
                flight.position[0] - Math.sin(flight.rotation[1]) * cameraDistance,
                flight.position[1] + 0.35,
                flight.position[2] - Math.cos(flight.rotation[1]) * cameraDistance,
            ];

    let status = flight.phase.replaceAll("_", " ");

    if (deployment.fairingOpen > 0 && deployment.fairingOpen < 1) {
        status = "FAIRING OPENING";
    } else if (deployment.satelliteEjection > 0 && deployment.satelliteEjection < 1) {
        status = "SATELLITE EJECTION";
    } else if (
        deployment.solarPanelDeployment > 0 &&
        deployment.solarPanelDeployment < 1
    ) {
        status = "SOLAR PANEL DEPLOYMENT";
    } else if (deployment.satelliteOrbitProgress > 0) {
        status = "SATELLITE ORBIT ESTABLISHED";
    }

    return {
        missionTime,
        countdown: 0,
        stage: flight.stage,
        altitude: flight.altitude,
        velocity: flight.velocity,
        fuel: Math.max(100 - missionTime * 0.8, 0),
        rocketPosition: flight.position,
        rocketRotation: flight.rotation,
        orbitInsertion,
        satelliteDeployed: deployment.satelliteDeployed,
        fairingOpen: deployment.fairingOpen,
        satelliteEjection: deployment.satelliteEjection,
        solarPanelDeployment: deployment.solarPanelDeployment,
        satelliteOrbitProgress: deployment.satelliteOrbitProgress,
        orbitTrailOpacity: deployment.orbitTrailOpacity,
        status,
        missionCompleted,
        launchPhase: flight.phase,
        isLaunching: !missionCompleted,
        engineIntensity: flight.engineIntensity,
        exhaustIntensity: flight.exhaustIntensity,
        smokeIntensity: flight.smokeIntensity,
        earthRotation,
        cameraPosition,
        cameraTarget,
        satellitePosition: deployment.satellitePosition,
        satelliteRotation: deployment.satelliteRotation,
        boosterPosition: flight.boosterPosition,
        boosterRotation: flight.boosterRotation,
        flameScale: [
            flamePulse * flight.engineIntensity,
            flameStretch * flight.engineIntensity,
            flamePulse * flight.engineIntensity,
        ],
    };
}

export default function useMissionSimulation() {
    const [simulation, setSimulation] = useState<MissionSimulationState>(
        createIdleState
    );
    const animationFrame = useRef<number | null>(null);

    const stopSimulation = useCallback(() => {
        if (animationFrame.current !== null) {
            cancelAnimationFrame(animationFrame.current);
            animationFrame.current = null;
        }
    }, []);

    const resetSimulation = useCallback(() => {
        stopSimulation();
        setSimulation(createIdleState());
    }, [stopSimulation]);

    const startSimulation = useCallback(
        (coordinates: LaunchCoordinates) => {
            stopSimulation();

            const startedAt = performance.now();

            const advance = (timestamp: number) => {
                const elapsedSeconds = (timestamp - startedAt) / 1000;
                const nextState = createSimulationState(
                    elapsedSeconds,
                    coordinates
                );

                setSimulation(nextState);

                if (!nextState.missionCompleted) {
                    animationFrame.current = requestAnimationFrame(advance);
                } else {
                    animationFrame.current = null;
                }
            };

            animationFrame.current = requestAnimationFrame(advance);
        },
        [stopSimulation]
    );

    useEffect(() => stopSimulation, [stopSimulation]);

    return {
        simulation,
        startSimulation,
        resetSimulation,
    };
}
