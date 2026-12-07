import { useCallback, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import MissionForm from "../components/MissionForm";
import MissionResult from "../components/MissionResult";
import EarthGlobe from "../components/Earth/EarthGlobe";
import type { MissionResponse } from "../types/mission";

const HISTORY_KEY = "astraplan:mission-history";
type ViewFlags = { atmosphere: boolean; stars: boolean; orbit: boolean; satellite: boolean };

export default function Home() {
    const [mission, setMission] = useState<MissionResponse | null>(null);
    const [history, setHistory] = useState<MissionResponse[]>([]);
    const [flags, setFlags] = useState<ViewFlags>({ atmosphere: true, stars: true, orbit: true, satellite: true });

    useEffect(() => {
        try { setHistory(JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]") as MissionResponse[]); } catch { setHistory([]); }
    }, []);

    const handleMission = useCallback((next: MissionResponse) => {
        setMission(next);
        setHistory((current) => {
            const updated = [next, ...current.filter((item) => item !== next)].slice(0, 8);
            localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
            return updated;
        });
    }, []);

    const toggle = (key: keyof ViewFlags) => setFlags((current) => ({ ...current, [key]: !current[key] }));

    return <div className="app-shell"><Navbar /><main className="content">
        <header className="page-heading"><div><div className="eyebrow">Aerospace planning workspace</div><h2>Design the mission.<br />Understand the trade-offs.</h2><p>Build an educational mission profile, evaluate launch vehicle fit, and inspect the resulting trajectory in a focused engineering console.</p></div></header>
        <div className="workspace"><aside><MissionForm onMissionGenerated={handleMission} />
            <section className="history"><div className="history-head"><h3>Mission history</h3><span>{history.length} saved locally</span></div>
                <div className="history-list">{history.length === 0 ? <p className="history-head"><span>Generated missions will appear here.</span></p> : history.map((item, index) => <button className="history-item" key={`${item.recommended_vehicle}-${index}`} onClick={() => setMission(item)}><span><strong>{item.mission_type}</strong><small>{item.recommended_vehicle} · {item.target_orbit}</small></span><span className="history-score">{item.mission_score}</span></button>)}</div>
            </section>
        </aside><section className="result-column"><MissionResult mission={mission} /></section></div>
        <section className="panel globe-section"><div className="globe-header"><div><div className="eyebrow">Live simulation view</div><h3>Orbital environment</h3><p>Drag to rotate · scroll to zoom · planning visualization only</p></div><div className="control-strip">{([ ["atmosphere", "Atmosphere"], ["stars", "Stars"], ["orbit", "Orbit path"], ["satellite", "Satellite"] ] as const).map(([key, label]) => <button key={key} className={`toggle ${flags[key] ? "active" : ""}`} onClick={() => toggle(key)} aria-pressed={flags[key]}>{flags[key] ? "●" : "○"} {label}</button>)}</div></div><EarthGlobe latitude={mission?.latitude} longitude={mission?.longitude} orbit={mission?.target_orbit} showAtmosphere={flags.atmosphere} showStars={flags.stars} showOrbit={flags.orbit} showSatellite={flags.satellite} /></section>
        <section className="panel about"><h3>About AstraPlan-AI</h3><p>An independent educational mission-planning simulation built to make aerospace trade-offs easier to explore. Vehicle and site datasets are maintained in this project; recommendations are explainable and designed for learning.</p><p className="notice">Simulation notice: outputs are illustrative only and are not flight-safety, procurement, regulatory, or launch-operations guidance. AstraPlan-AI is not affiliated with NASA, SpaceX, or any other space organization.</p></section>
    </main></div>;
}
