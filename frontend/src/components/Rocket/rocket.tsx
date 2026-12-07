import { forwardRef } from "react";
import * as THREE from "three";

import type { Vector3 } from "../../types/simulation";

import Flame from "../Earth/Flame";
import SmokeTrail from "../Earth/SmokeTrail";
import ParticleExhaust from "./ParticleExhaust";

interface Props {
    position: Vector3;
    rotation: Vector3;

    launch: boolean;
    missionTime: number;
    stage: number;

    flameScale: Vector3;

    engineIntensity: number;
    exhaustIntensity: number;
    smokeIntensity: number;
}

/*
=====================================================
ROCKET SCALE
=====================================================
*/

const ROCKET_SCALE = 0.15;


/*
=====================================================
PROCEDURAL ROCKET
=====================================================

No GLB.
No external model.
Everything is generated with Three.js.
*/

const Rocket = forwardRef<THREE.Group, Props>(function Rocket(
    {
        position,
        rotation,

        launch,
        missionTime,
        stage,

        flameScale,

        engineIntensity,
        exhaustIntensity,
        smokeIntensity,
    },
    ref
) {

    /*
    =================================================
    MATERIALS
    =================================================
    */

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: "#d7dce2",
        metalness: 0.65,
        roughness: 0.32,
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
        color: "#20252b",
        metalness: 0.75,
        roughness: 0.28,
    });

    const blackMaterial = new THREE.MeshStandardMaterial({
        color: "#11151a",
        metalness: 0.8,
        roughness: 0.25,
    });

    const noseMaterial = new THREE.MeshStandardMaterial({
        color: "#c7ccd2",
        metalness: 0.55,
        roughness: 0.35,
    });

    const finMaterial = new THREE.MeshStandardMaterial({
        color: "#4b5563",
        metalness: 0.55,
        roughness: 0.4,
    });

    const engineMaterial = new THREE.MeshStandardMaterial({
        color: "#30343a",
        metalness: 0.9,
        roughness: 0.2,
    });

    const windowMaterial = new THREE.MeshStandardMaterial({
        color: "#172554",
        metalness: 0.7,
        roughness: 0.18,
        emissive: "#0f172a",
        emissiveIntensity: 0.35,
    });


    /*
    =================================================
    ROCKET BODY
    =================================================
    */

    return (
        <group
            ref={ref}
            position={position}
            rotation={rotation}
            scale={ROCKET_SCALE}
        >

            {/* =========================================
                FIRST STAGE
            ========================================= */}

            <mesh
                position={[0, -0.05, 0]}
                castShadow
                receiveShadow
                material={bodyMaterial}
            >
                <cylinderGeometry
                    args={[0.20, 0.20, 0.82, 32]}
                />
            </mesh>


            {/* =========================================
                FIRST STAGE BAND
            ========================================= */}

            <mesh
                position={[0, 0.30, 0]}
                castShadow
                material={darkMaterial}
            >
                <cylinderGeometry
                    args={[0.205, 0.205, 0.055, 32]}
                />
            </mesh>


            {/* =========================================
                INTERSTAGE
            ========================================= */}

            <mesh
                position={[0, 0.39, 0]}
                castShadow
                material={blackMaterial}
            >
                <cylinderGeometry
                    args={[0.175, 0.20, 0.10, 32]}
                />
            </mesh>


            {/* =========================================
                SECOND STAGE
            ========================================= */}

            <mesh
                position={[0, 0.55, 0]}
                castShadow
                receiveShadow
                material={bodyMaterial}
            >
                <cylinderGeometry
                    args={[0.17, 0.17, 0.30, 32]}
                />
            </mesh>


            {/* =========================================
                UPPER STAGE BAND
            ========================================= */}

            <mesh
                position={[0, 0.70, 0]}
                castShadow
                material={darkMaterial}
            >
                <cylinderGeometry
                    args={[0.173, 0.173, 0.035, 32]}
                />
            </mesh>


            {/* =========================================
                NOSE CONE
            ========================================= */}

            <mesh
                position={[0, 0.88, 0]}
                castShadow
                material={noseMaterial}
            >
                <coneGeometry
                    args={[0.17, 0.34, 32]}
                />
            </mesh>


            {/* =========================================
                FAIRING TIP
            ========================================= */}

            <mesh
                position={[0, 1.05, 0]}
                castShadow
                material={darkMaterial}
            >
                <sphereGeometry
                    args={[0.025, 16, 8]}
                />
            </mesh>


            {/* =========================================
                PAYLOAD SENSOR
            ========================================= */}

            <mesh
                position={[0, 0.78, 0.171]}
                rotation={[Math.PI / 2, 0, 0]}
                material={windowMaterial}
            >
                <circleGeometry
                    args={[0.055, 24]}
                />
            </mesh>


            {/* =========================================
                AERODYNAMIC FINS
            ========================================= */}

            <Fin
                position={[0.22, -0.27, 0]}
                rotation={[0, 0, -0.18]}
                material={finMaterial}
            />

            <Fin
                position={[-0.22, -0.27, 0]}
                rotation={[0, 0, 0.18]}
                material={finMaterial}
            />

            <Fin
                position={[0, -0.27, 0.22]}
                rotation={[0.18, 0, 0]}
                material={finMaterial}
            />

            <Fin
                position={[0, -0.27, -0.22]}
                rotation={[-0.18, 0, 0]}
                material={finMaterial}
            />


            {/* =========================================
                ENGINE SECTION
            ========================================= */}

            <mesh
                position={[0, -0.49, 0]}
                castShadow
                material={darkMaterial}
            >
                <cylinderGeometry
                    args={[0.21, 0.21, 0.08, 32]}
                />
            </mesh>


            {/* =========================================
                CENTER ENGINE
            ========================================= */}

            <Engine
                position={[0, -0.55, 0]}
                material={engineMaterial}
            />


            {/* =========================================
                OUTER ENGINES
            ========================================= */}

            <Engine
                position={[0.105, -0.55, 0.105]}
                scale={0.72}
                material={engineMaterial}
            />

            <Engine
                position={[-0.105, -0.55, 0.105]}
                scale={0.72}
                material={engineMaterial}
            />

            <Engine
                position={[0.105, -0.55, -0.105]}
                scale={0.72}
                material={engineMaterial}
            />

            <Engine
                position={[-0.105, -0.55, -0.105]}
                scale={0.72}
                material={engineMaterial}
            />


            {/* =========================================
                FLAME
            ========================================= */}

            <Flame
                visible={
                    launch &&
                    engineIntensity > 0
                }
                scale={flameScale}
                intensity={engineIntensity}
            />


            {/* =========================================
                PARTICLE EXHAUST
            ========================================= */}

            <ParticleExhaust
                visible={
                    launch &&
                    exhaustIntensity > 0
                }
                missionTime={missionTime}
                intensity={exhaustIntensity}
            />


            {/* =========================================
                SMOKE TRAIL
            ========================================= */}

            <SmokeTrail
                visible={
                    launch &&
                    smokeIntensity > 0
                }
                missionTime={missionTime}
                intensity={smokeIntensity}
            />


            {/* =========================================
                SIDE BOOSTERS
            ========================================= */}

            {stage < 2 && (
                <>
                    <BoosterBody
                        position={[-0.29, -0.08, 0]}
                        rotation={[0, 0, 0]}
                        material={bodyMaterial}
                    />

                    <BoosterBody
                        position={[0.29, -0.08, 0]}
                        rotation={[0, 0, 0]}
                        material={bodyMaterial}
                    />
                </>
            )}

        </group>
    );
});


/*
=====================================================
ENGINE
=====================================================
*/

interface EngineProps {
    position: Vector3;
    material: THREE.Material;
    scale?: number;
}

function Engine({
    position,
    material,
    scale = 1,
}: EngineProps) {

    return (
        <group
            position={position}
            scale={scale}
        >

            <mesh
                castShadow
                material={material}
            >
                <cylinderGeometry
                    args={[0.045, 0.032, 0.10, 20]}
                />
            </mesh>

            <mesh
                position={[0, -0.065, 0]}
                rotation={[Math.PI, 0, 0]}
                material={material}
            >
                <coneGeometry
                    args={[
                        0.055,
                        0.09,
                        20,
                        1,
                        true,
                    ]}
                />
            </mesh>

        </group>
    );
}


/*
=====================================================
AERODYNAMIC FIN
=====================================================
*/

interface FinProps {
    position: Vector3;
    rotation: Vector3;
    material: THREE.Material;
}

function Fin({
    position,
    rotation,
    material,
}: FinProps) {

    return (
        <mesh
            position={position}
            rotation={rotation}
            castShadow
            material={material}
        >
            <boxGeometry
                args={[0.055, 0.30, 0.16]}
            />
        </mesh>
    );
}


/*
=====================================================
SIDE BOOSTER
=====================================================
*/

interface BoosterBodyProps {
    position: Vector3;
    rotation: Vector3;
    material: THREE.Material;
}

function BoosterBody({
    position,
    rotation,
    material,
}: BoosterBodyProps) {

    return (
        <group
            position={position}
            rotation={rotation}
        >

            {/* Booster body */}

            <mesh
                castShadow
                receiveShadow
                material={material}
            >
                <cylinderGeometry
                    args={[0.095, 0.095, 0.70, 24]}
                />
            </mesh>


            {/* Booster nose */}

            <mesh
                position={[0, 0.43, 0]}
                castShadow
                material={material}
            >
                <coneGeometry
                    args={[0.095, 0.16, 24]}
                />
            </mesh>


            {/* Booster engine */}

            <Engine
                position={[0, -0.40, 0]}
                scale={0.8}
                material={material}
            />

        </group>
    );
}


export default Rocket;