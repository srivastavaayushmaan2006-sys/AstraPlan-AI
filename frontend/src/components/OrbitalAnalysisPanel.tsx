import { useState } from "react";
import { calculateHohmann, calculateOrbit, describeApiError, propagateOrbit, type OrbitalCalculation, type PropagationResult } from "../services/orbitalService";

interface Props {
    onPropagation?: (result: PropagationResult | null) => void;
    onAnalysis?: (result: OrbitalCalculation | null) => void;
}

export default function OrbitalAnalysisPanel({ onPropagation, onAnalysis }: Props) {
    const [altitude, setAltitude] = useState(400);
    const [eccentricity, setEccentricity] = useState(0);
    const [inclination, setInclination] = useState(51.6);
    const [elapsed, setElapsed] = useState(0);
    const [analysis, setAnalysis] = useState<OrbitalCalculation | null>(null);
    const [propagation, setPropagation] = useState<PropagationResult | null>(null);
    const [hohmann, setHohmann] = useState<{ total_delta_v_km_s: number } | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const run = async () => {
        setAnalysis(null); setPropagation(null); setHohmann(null); onAnalysis?.(null); onPropagation?.(null);
        if (!Number.isFinite(altitude) || altitude < 0 || !Number.isFinite(eccentricity) || eccentricity < 0 || eccentricity >= 1 || !Number.isFinite(inclination) || inclination < -360 || inclination > 360 || !Number.isFinite(elapsed) || elapsed < 0) {
            setError("Enter finite values within the allowed ranges: altitude ≥ 0 km, eccentricity [0, 1), inclination −360…360°, and elapsed time ≥ 0 s.");
            return;
        }
        setBusy(true); setError("");
        try {
            const [orbit, propagated, transfer] = await Promise.all([
                calculateOrbit({ altitude_km: altitude, eccentricity, inclination_deg: inclination }),
                propagateOrbit({ altitude_km: altitude, eccentricity, initial_true_anomaly_deg: 0, elapsed_s: elapsed, inclination_deg: inclination }),
                calculateHohmann({ initial_altitude_km: altitude, target_altitude_km: Math.max(altitude + 100, altitude * 1.5) }),
            ]);
            setAnalysis(orbit.data); setPropagation(propagated.data); setHohmann(transfer.data); onAnalysis?.(orbit.data); onPropagation?.(propagated.data);
        } catch (requestError) {
            setError(describeApiError(requestError, "Orbital analysis failed. Check the inputs and backend connection."));
        } finally { setBusy(false); }
    };

    return <section className="panel panel-pad orbital-panel"><div className="section-heading"><div><h3>Orbital mechanics console</h3><p>Backend-authoritative idealized two-body calculations. Altitude is periapsis altitude for eccentric orbits.</p></div><span className="metric-accent">{analysis ? "CALCULATED" : "READY"}</span></div><div className="orbit-inputs"><label>Periapsis altitude (km)<input type="number" min="0" max="100000" value={altitude} onChange={(e) => setAltitude(Number(e.target.value))} /></label><label>Eccentricity<input type="number" min="0" max="0.999" step="0.01" value={eccentricity} onChange={(e) => setEccentricity(Number(e.target.value))} /></label><label>Inclination (deg)<input type="number" min="-360" max="360" value={inclination} onChange={(e) => setInclination(Number(e.target.value))} /></label><label>Elapsed time (s)<input type="number" min="0" value={elapsed} onChange={(e) => setElapsed(Number(e.target.value))} /></label></div><button className="primary-button compact" onClick={run} disabled={busy}>{busy ? "Calculating..." : "Run orbital analysis"}</button>{error && <p className="error-box" role="alert">{error}</p>}{analysis && <><div className="orbit-metrics"><span><b>Periapsis velocity</b>{analysis.velocity_km_s.toFixed(3)} km/s</span><span><b>Escape velocity</b>{analysis.escape_velocity_km_s.toFixed(3)} km/s</span><span><b>Period</b>{analysis.orbital_period_min.toFixed(1)} min</span><span><b>Energy</b>{analysis.specific_orbital_energy_km2_s2.toFixed(2)} km2/s2</span>{propagation && <span><b>Propagated phase</b>{propagation.true_anomaly_deg.toFixed(2)} deg</span>}{hohmann && <span><b>Hohmann dv</b>{hohmann.total_delta_v_km_s.toFixed(3)} km/s</span>}</div><small className="muted-copy">{analysis.eccentricity > 0 ? `Apoapsis: ${analysis.apoapsis_altitude_km.toFixed(1)} km. ` : "Circular compatibility mode. "}Idealized two-body model; no perturbations or atmospheric drag.</small></>}</section>;
}
