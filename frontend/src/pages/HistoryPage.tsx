import type { MissionResponse } from "../types/mission";
import { missionDate } from "../app/missionStore";
import { Empty } from "./DashboardPage";
import { PageFrame } from "./MissionPlannerPage";

export default function HistoryPage({ history, onOpen }: { history: MissionResponse[]; onOpen: (mission: MissionResponse) => void }) {
    return <PageFrame eyebrow="Mission archive" title="Mission history" description="Reopen previous mission studies saved locally in this browser. History is intentionally kept on-device for this educational application."><section className="panel panel-pad">{history.length === 0 ? <Empty title="Your archive is empty" text="Generate a mission to create the first saved planning study." /> : <div className="table-wrap"><table><thead><tr><th>Mission</th><th>Payload</th><th>Orbit</th><th>Vehicle</th><th>Cost</th><th>Score</th><th>Date</th><th /></tr></thead><tbody>{history.map((item, index) => <tr key={`${item.recommended_vehicle}-${index}`}><td><strong>{item.mission_type}</strong><small>{item.launch_site}</small></td><td>{item.payload_mass_kg.toLocaleString()} kg</td><td>{item.target_orbit}</td><td>{item.recommended_vehicle}</td><td>${item.estimated_cost_usd.toLocaleString()}</td><td className="table-score">{item.mission_score}</td><td>{missionDate(index)}</td><td><button className="text-button" onClick={() => onOpen(item)}>Reopen</button></td></tr>)}</tbody></table></div>}</section></PageFrame>;
}
