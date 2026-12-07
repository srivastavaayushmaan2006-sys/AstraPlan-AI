import { useState } from "react";
import EarthGlobe from "../components/Earth/EarthGlobe";
import type { MissionResponse } from "../types/mission";
import { PageFrame } from "./MissionPlannerPage";

export default function VisualizationPage({ mission }: { mission: MissionResponse | null }) {
    const [flags, setFlags] = useState({ atmosphere: true, stars: true, orbit: true, satellite: true });
    const toggle = (key: keyof typeof flags) => setFlags((current) => ({ ...current, [key]: !current[key] }));
    return <PageFrame eyebrow="Simulation environment" title="3D mission visualization" description="Explore the modeled Earth, launch site, orbital trajectory, and mission satellite. This is an educational visualization, not live tracking."><section className="panel immersive-panel"><div className="visual-toolbar"><div><strong>Orbital environment</strong><small>{mission ? `${mission.target_orbit} · ${mission.launch_site}` : "Awaiting a generated mission"}</small></div><div className="control-strip">{(["atmosphere", "stars", "orbit", "satellite"] as const).map((key) => <button className={`toggle ${flags[key] ? "active" : ""}`} key={key} onClick={() => toggle(key)} aria-pressed={flags[key]}>{flags[key] ? "●" : "○"} {key}</button>)}</div></div><EarthGlobe latitude={mission?.latitude} longitude={mission?.longitude} orbit={mission?.target_orbit} showAtmosphere={flags.atmosphere} showStars={flags.stars} showOrbit={flags.orbit} showSatellite={flags.satellite} /></section><div className="info-strip"><div><b>Interaction</b><span>Drag to rotate · scroll to zoom</span></div><div><b>Data mode</b><span>Project datasets and simulated trajectory</span></div><div><b>Fallback</b><span>WebGL unavailable message is provided by the renderer</span></div></div></PageFrame>;
}
