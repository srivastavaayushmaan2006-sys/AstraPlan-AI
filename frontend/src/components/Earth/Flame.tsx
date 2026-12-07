import type { Vector3 } from "../../types/simulation";

interface Props {
    visible: boolean;
    scale: Vector3;
    intensity: number;
}

export default function Flame({
    visible,
    scale,
    intensity,
}: Props) {

    /*
    =================================================
    ENGINE FLAME
    =================================================

    Keep the flame compact.

    The rocket itself is already scaled by the
    parent Rocket group, so we don't want another
    huge multiplier here.
    */

    const safeIntensity = Math.max(
        0,
        Math.min(intensity, 1.5)
    );

    return (

        <group
            visible={visible}
            position={[0, -0.48, 0]}
            scale={[
                Math.min(scale[0], 1.2),
                Math.min(scale[1], 1.2),
                Math.min(scale[2], 1.2),
            ]}
        >

            {/* =====================================
                INNER ENGINE FLAME
            ====================================== */}

            <mesh
                rotation={[
                    Math.PI,
                    0,
                    0,
                ]}
            >

                <coneGeometry
                    args={[
                        0.025,
                        0.16,
                        16,
                    ]}
                />

                <meshBasicMaterial
                    color="#fff4a3"
                    toneMapped={false}
                    transparent
                    opacity={
                        0.85 +
                        safeIntensity * 0.1
                    }
                />

            </mesh>


            {/* =====================================
                OUTER FLAME
            ====================================== */}

            <mesh
                position={[
                    0,
                    -0.055,
                    0,
                ]}
                rotation={[
                    Math.PI,
                    0,
                    0,
                ]}
            >

                <coneGeometry
                    args={[
                        0.045,
                        0.24,
                        16,
                    ]}
                />

                <meshBasicMaterial
                    color="#ff6a00"
                    toneMapped={false}
                    transparent
                    opacity={
                        0.55 *
                        safeIntensity
                    }
                />

            </mesh>

        </group>
    );
}