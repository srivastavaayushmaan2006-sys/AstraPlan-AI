import type { Vector3 } from "../../types/simulation";

interface Props {
    separated: boolean;
    position: Vector3;
    rotation: Vector3;
}

export default function Booster({
    separated,
    position,
    rotation,
}: Props) {
    return (
        <mesh visible={separated} position={position} rotation={rotation}>
            <cylinderGeometry args={[0.04, 0.04, 0.25, 20]} />
            <meshStandardMaterial
                color="#cfcfcf"
                metalness={0.8}
                roughness={0.3}
            />
        </mesh>
    );
}
