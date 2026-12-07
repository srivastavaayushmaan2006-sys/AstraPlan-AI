import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, Suspense, type ErrorInfo, type ReactNode } from "react";
import * as THREE from "three";

import Atmosphere from "./Atmosphere";
import Earth from "./Earth";
import MissionSatellite from "./MissionSatellite";
import StarsField from "./Starfield";
import OrbitRing from "../OrbitRing";

interface EarthGlobeProps {
    latitude?: number;
    longitude?: number;
    orbit?: string;
    showAtmosphere?: boolean;
    showStars?: boolean;
    showOrbit?: boolean;
    showSatellite?: boolean;
    simulationPositionKm?: [number, number, number];
    orbitElements?: {
        semiMajorAxisKm: number;
        eccentricity: number;
        inclinationDeg: number;
    };
}

interface TextureErrorBoundaryProps {
    children: ReactNode;
}

interface TextureErrorBoundaryState {
    hasError: boolean;
}

class TextureErrorBoundary extends Component<
    TextureErrorBoundaryProps,
    TextureErrorBoundaryState
> {
    public state: TextureErrorBoundaryState = { hasError: false };

    public static getDerivedStateFromError(): TextureErrorBoundaryState {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Earth texture could not be rendered.", error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="flex h-full items-center justify-center bg-slate-950 p-6 text-center text-slate-300">
                    Earth imagery is unavailable. Please refresh and try again.
                </div>
            );
        }

        return this.props.children;
    }
}

const orbitRadii: Record<string, number> = {
    LEO: 1.18,
    SSO: 1.24,
    MEO: 1.45,
    GEO: 1.75,
};

export default function EarthGlobe({ latitude, longitude, orbit, simulationPositionKm, orbitElements, showAtmosphere = true, showStars = true, showOrbit = true, showSatellite = true }: EarthGlobeProps) {
    const missionOrbit = orbit && orbitRadii[orbit] ? orbit : "LEO";
    const orbitRadius = orbitRadii[missionOrbit];

    return (
        <div className="h-[560px] overflow-hidden rounded-b-xl bg-slate-950">
            <TextureErrorBoundary>
                <Canvas
                    camera={{ position: [0, 0.25, 4.25], fov: 42 }}
                    dpr={[1, 2]}
                    shadows
                    gl={{ antialias: true, powerPreference: "high-performance" }}
                    onCreated={({ gl, scene }) => {
                        scene.background = new THREE.Color("#020617");
                        gl.domElement.addEventListener("webglcontextlost", (event) => {
                            event.preventDefault();
                            console.error("WebGL context was lost; the renderer will attempt to restore it.");
                        });
                    }}
                    fallback={(
                        <div className="flex h-full items-center justify-center p-6 text-center text-slate-300">
                            WebGL is unavailable in this browser.
                        </div>
                    )}
                >
                    <ambientLight intensity={0.28} />
                    <directionalLight
                        castShadow
                        intensity={2.2}
                        position={[5, 3, 5]}
                        shadow-mapSize={[1024, 1024]}
                    />

                    <Suspense fallback={null}>
                        <Earth latitude={latitude} longitude={longitude} />
                        {showAtmosphere && <Atmosphere />}
                    </Suspense>
                    {showStars && <StarsField />}
                    {showOrbit && <OrbitRing orbit={missionOrbit} {...orbitElements} />}
                    {showSatellite && <MissionSatellite fallbackRadius={orbitRadius} positionKm={simulationPositionKm} />}

                    <OrbitControls
                        enablePan={false}
                        minDistance={2.5}
                        maxDistance={7}
                        target={[0, 0, 0]}
                    />
                </Canvas>
            </TextureErrorBoundary>
        </div>
    );
}
