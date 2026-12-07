import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { kmToScene, type CartesianKm } from "../../utils/orbitalVisualization";

interface Props {
    fallbackRadius: number;
    positionKm?: CartesianKm;
}

export default function MissionSatellite({ fallbackRadius, positionKm }: Props) {
    const orbitRef = useRef<THREE.Group>(null);
    const hasBackendPosition = Boolean(positionKm?.every(Number.isFinite));

    useFrame((_, delta) => {
        if (!hasBackendPosition && orbitRef.current) {
            orbitRef.current.rotation.z += delta * 0.04;
        }
    });

    const position = hasBackendPosition ? kmToScene(positionKm!) : [fallbackRadius, 0, 0] as [number, number, number];
    return (
        <group ref={orbitRef}>
            <group position={position} rotation={[0.2, 0, 0]}>
                <mesh>
                    <boxGeometry args={[0.09, 0.07, 0.12]} />
                    <meshStandardMaterial color="#dbeafe" metalness={0.65} roughness={0.35} />
                </mesh>
                <mesh position={[-0.16, 0, 0]}>
                    <boxGeometry args={[0.2, 0.01, 0.07]} />
                    <meshStandardMaterial color="#1d4ed8" emissive="#172554" emissiveIntensity={0.5} />
                </mesh>
                <mesh position={[0.16, 0, 0]}>
                    <boxGeometry args={[0.2, 0.01, 0.07]} />
                    <meshStandardMaterial color="#1d4ed8" emissive="#172554" emissiveIntensity={0.5} />
                </mesh>
            </group>
        </group>
    );
}
