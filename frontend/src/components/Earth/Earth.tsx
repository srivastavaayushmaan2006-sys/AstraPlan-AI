import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

import LaunchMarker from "../LaunchMarker/LaunchMarker";

interface Props {
    latitude?: number;
    longitude?: number;
}

export default function Earth({ latitude, longitude }: Props) {
    const earthRef = useRef<THREE.Group>(null);
    const earthTexture = useLoader(
        THREE.TextureLoader,
        "/textures/earth.jpg"
    );

    earthTexture.colorSpace = THREE.SRGBColorSpace;
    earthTexture.anisotropy = 2;

    useFrame((_, delta) => {
        if (earthRef.current) {
            earthRef.current.rotation.y += delta * 0.08;
        }
    });

    return (
        <group ref={earthRef}>
            <mesh castShadow receiveShadow>
                <sphereGeometry args={[1, 48, 48]} />
                <meshStandardMaterial
                    map={earthTexture}
                    metalness={0}
                    roughness={1}
                />
            </mesh>
            {Number.isFinite(latitude) && Number.isFinite(longitude) && (
                <LaunchMarker latitude={latitude!} longitude={longitude!} />
            )}
        </group>
    );
}
