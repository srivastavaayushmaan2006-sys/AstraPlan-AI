import { Line, Torus } from "@react-three/drei";
import { sampleOrbitalPath } from "../utils/orbitalVisualization";

interface Props {
    orbit: string;
    semiMajorAxisKm?: number;
    eccentricity?: number;
    inclinationDeg?: number;
}

export default function OrbitRing({ orbit, semiMajorAxisKm, eccentricity = 0, inclinationDeg = 0 }: Props) {

    let radius = 1.3;
    let color = "#22d3ee";

    switch (orbit) {

        case "LEO":
            radius = 1.18;
            color = "#22d3ee";
            break;

        case "SSO":
            radius = 1.24;
            color = "#38bdf8";
            break;

        case "MEO":
            radius = 1.45;
            color = "#8b5cf6";
            break;

        case "GEO":
            radius = 1.75;
            color = "#f59e0b";
            break;

    }

    if (Number.isFinite(semiMajorAxisKm) && Number.isFinite(eccentricity) && Number.isFinite(inclinationDeg)) {
        const points = sampleOrbitalPath(semiMajorAxisKm!, eccentricity, inclinationDeg);
        return <Line points={[...points, points[0]]} color={color} lineWidth={1.2} transparent opacity={0.82} />;
    }

    return (

        <Torus
            args={[radius, 0.01, 24, 200]}
            rotation={[Math.PI / 2, 0, 0]}
        >

            <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={2}
            />

        </Torus>

    );

}
