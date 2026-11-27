import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export default function Earth() {
    const earthRef = useRef<THREE.Mesh>(null);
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
        <mesh
            ref={earthRef}
            castShadow
            receiveShadow={true}
        >
            <sphereGeometry
                args={[1, 48, 48]}
            />

            <meshStandardMaterial
                map={earthTexture}
                metalness={0}
                roughness={1}
            />
        </mesh>
    );
}
