interface Props {
    openProgress: number;
}

export default function Fairing({ openProgress }: Props) {
    const openingAngle = openProgress * 0.9;
    const offset = openProgress * 0.08;

    return (
        <group position={[0, 0.16, 0]}>
            <mesh
                position={[-offset, 0, 0]}
                rotation={[0, 0, openingAngle]}
            >
                <coneGeometry args={[0.06, 0.22, 16, 1, true, 0, Math.PI]} />
                <meshStandardMaterial color="#d9d9d9" metalness={0.7} />
            </mesh>
            <mesh
                position={[offset, 0, 0]}
                rotation={[0, Math.PI, -openingAngle]}
            >
                <coneGeometry args={[0.06, 0.22, 16, 1, true, 0, Math.PI]} />
                <meshStandardMaterial color="#d9d9d9" metalness={0.7} />
            </mesh>
        </group>
    );
}
