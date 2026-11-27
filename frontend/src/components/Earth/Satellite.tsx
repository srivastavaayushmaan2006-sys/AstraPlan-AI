import type { Vector3 } from "../../types/simulation";

interface Props {
    visible: boolean;
    position: Vector3;
    rotation: Vector3;
    solarPanelProgress: number;
}

export default function Satellite({
    visible,
    position,
    rotation,
    solarPanelProgress,
}: Props) {
    const panelOffset = 0.1 + solarPanelProgress * 0.15;
    const panelRotation = (1 - solarPanelProgress) * Math.PI / 2;

    return (
        <group visible={visible} position={position} rotation={rotation}>
            <mesh>
                <boxGeometry args={[0.07, 0.07, 0.1]} />
                <meshStandardMaterial color="#d9d9d9" metalness={0.6} />
            </mesh>

            <group
                position={[-panelOffset, 0, 0]}
                rotation={[0, 0, panelRotation]}
            >
                <mesh>
                    <boxGeometry args={[0.24, 0.012, 0.08]} />
                    <meshStandardMaterial
                        color="#1d4ed8"
                        emissive="#1e3a8a"
                        emissiveIntensity={0.4}
                    />
                </mesh>
            </group>

            <group
                position={[panelOffset, 0, 0]}
                rotation={[0, 0, -panelRotation]}
            >
                <mesh>
                    <boxGeometry args={[0.24, 0.012, 0.08]} />
                    <meshStandardMaterial
                        color="#1d4ed8"
                        emissive="#1e3a8a"
                        emissiveIntensity={0.4}
                    />
                </mesh>
            </group>
        </group>
    );
}
