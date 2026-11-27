interface Props {
    visible: boolean;
    missionTime: number;
    intensity: number;
}

const particleOffsets = Array.from({ length: 56 }, (_, index) => {
    const age = index / 56;

    return {
        age,
        spread: [
            Math.sin(index * 93.17) * 0.045,
            -age * 0.55,
            Math.cos(index * 47.31) * 0.045,
        ] as [number, number, number],
    };
});

export default function ParticleExhaust({
    visible,
    missionTime,
    intensity,
}: Props) {
    return (
        <group visible={visible}>
            {particleOffsets.map(({ age, spread }, index) => {
                const phase = (missionTime * 2.4 + age) % 1;
                const scale = (0.015 + phase * 0.05) * intensity;

                return (
                    <mesh
                        key={index}
                        position={[
                            spread[0] * (1 + phase * 2),
                            spread[1] - phase * 0.4,
                            spread[2] * (1 + phase * 2),
                        ]}
                        scale={scale}
                    >
                        <sphereGeometry args={[0.03, 6, 6]} />
                        <meshBasicMaterial
                            color={phase < 0.45 ? "#fff7b2" : "#ff6b00"}
                            transparent
                            opacity={(1 - phase) * Math.min(intensity, 1)}
                        />
                    </mesh>
                );
            })}
        </group>
    );
}
