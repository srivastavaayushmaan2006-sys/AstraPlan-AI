import { Line } from "@react-three/drei";

interface Props {
    progress: number;
    opacity: number;
}

export default function OrbitTrail({ progress, opacity }: Props) {
    if (opacity === 0) {
        return null;
    }

    const segments = 80;
    const sweep = Math.max(progress * Math.PI * 2, 0.08);
    const points = Array.from({ length: segments }, (_, index) => {
        const angle = -sweep + (sweep * index) / (segments - 1);

        return [Math.cos(angle) * 1.45, 0, Math.sin(angle) * 1.45] as [
            number,
            number,
            number,
        ];
    });

    return (
        <Line
            points={points}
            color="#7dd3fc"
            transparent
            opacity={opacity}
            lineWidth={1.5}
        />
    );
}
