import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, Suspense, type ErrorInfo, type ReactNode } from "react";
import * as THREE from "three";

import Atmosphere from "./Atmosphere";
import Earth from "./Earth";
import StarsField from "./Starfield";

interface EarthGlobeProps {
    latitude?: number;
    longitude?: number;
    orbit?: string;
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

export default function EarthGlobe(_props: EarthGlobeProps) {
    return (
        <div className="h-[650px] overflow-hidden rounded-xl bg-slate-950">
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
                        <Earth />
                        <Atmosphere />
                    </Suspense>
                    <StarsField />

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
