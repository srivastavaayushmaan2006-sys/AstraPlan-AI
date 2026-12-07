import { useState } from "react";
import EarthGlobe from "../components/Earth/EarthGlobe";
import type { MissionResponse } from "../types/mission";
import { PageFrame } from "./MissionPlannerPage";
import OrbitalAnalysisPanel from "../components/OrbitalAnalysisPanel";
import type { OrbitalCalculation, PropagationResult } from "../services/orbitalService";

export default function VisualizationPage({ mission }: { mission: MissionResponse | null }) {
    const [flags, setFlags] = useState({ atmosphere: true, stars: true, orbit: true, satellite: true });
    const [propagation, setPropagation] = useState<PropagationResult | null>(null);
    const [analysis, setAnalysis] = useState<OrbitalCalculation | null>(null);
    const toggle = (key: keyof typeof flags) => setFlags((current) => ({ ...current, [key]: !current[key] }));
    return <PageFrame eyebrow="Simulation environment" title="3D mission visualization" description="Explore the modeled Earth, launch site, orbital trajectory, and mission satellite. This is an educational visualization, not live tracking."><OrbitalAnalysisPanel onAnalysis={setAnalysis} onPropagation={setPropagation} /><section className="panel immersive-panel section-gap"><div className="visual-toolbar"><div><strong>Orbital environment</strong><small>{mission ? `${mission.target_orbit} · ${mission.launch_site}` : "Awaiting a generated mission"}{propagation ? ` · phase ${propagation.true_anomaly_deg.toFixed(1)} deg` : ""}</small></div><div className="control-strip">{(["atmosphere", "stars", "orbit", "satellite"] as const).map((key) => <button className={`toggle ${flags[key] ? "active" : ""}`} key={key} onClick={() => toggle(key)} aria-pressed={flags[key]}>{flags[key] ? "●" : "○"} {key}</button>)}</div></div><EarthGlobe latitude={mission?.latitude} longitude={mission?.longitude} orbit={mission?.target_orbit} orbitElements={analysis ? { semiMajorAxisKm: analysis.semi_major_axis_km, eccentricity: analysis.eccentricity, inclinationDeg: analysis.inclination_deg } : undefined} simulationPositionKm={propagation?.position_km} showAtmosphere={flags.atmosphere} showStars={flags.stars} showOrbit={flags.orbit} showSatellite={flags.satellite} /></section><div className="info-strip"><div><b>Interaction</b><span>Drag to rotate · scroll to zoom</span></div><div><b>Data mode</b><span>Backend-propagated idealized two-body position</span></div><div><b>Fallback</b><span>WebGL unavailable message is provided by the renderer</span></div></div></PageFrame>;
}
