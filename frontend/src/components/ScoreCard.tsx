interface Props { score: number; }
export default function ScoreCard({ score }: Props) {
    const status = score >= 90 ? "Excellent" : score >= 70 ? "Good" : score >= 50 ? "Review constraints" : "Needs improvement";
    return <section className="panel panel-pad"><div className="panel-title"><div><h3>Mission score</h3><p>Composite planning score from the project dataset</p></div><span className="metric-accent">{status}</span></div><div className="score-layout"><div><div className="score-number">{score}</div><div className="score-caption">out of 100 · educational estimate</div></div><div><div className="bar"><span style={{ width: `${Math.min(Math.max(score, 0), 100)}%` }} /></div><p className="score-caption">Higher scores indicate a stronger fit across payload, orbit, reliability, cost, and conditions.</p></div></div></section>;
}
