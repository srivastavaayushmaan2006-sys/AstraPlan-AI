import * as THREE from "three";

export default function Atmosphere() {

    return (

        <mesh>

            <sphereGeometry args={[1.03, 64, 64]} />

            <meshBasicMaterial
                color="#4FC3F7"
                transparent
                opacity={0.18}
                side={THREE.BackSide}
            />

        </mesh>

    );

}