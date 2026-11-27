interface Props {
    visible: boolean;
    missionTime: number;
    intensity: number;
}

const particleOffsets = Array.from({ length: 80 }, (_, index) => {
    const age = index / 80;

    return {
        age,
        offset: [
            Math.sin(index * 12.9898) * 0.025,
            -age * 0.75,
            Math.cos(index * 78.233) * 0.025,
        ] as [number, number, number],
    };
});

export default function SmokeTrail({ visible, missionTime, intensity }: Props) {
    return (
        <group visible={visible}>
            {particleOffsets.map(({ age, offset }, index) => {
                const phase = (missionTime * 0.8 + age) % 1;
                const scale = Math.max(phase * 0.25, 0.01);

                return (
                    <mesh
                        key={index}
                        position={[
                            offset[0],
                            offset[1] - phase * 0.25,
                            offset[2],
                        ]}
                        scale={scale * intensity}
                    >
                        <sphereGeometry args={[0.05, 8, 8]} />
                        <meshStandardMaterial
                            color="#bdbdbd"
                            transparent
                            opacity={(1 - phase) * intensity}
                        />
                    </mesh>
                );
            })}
        </group>
    );
}
