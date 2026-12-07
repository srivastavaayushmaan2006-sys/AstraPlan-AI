import { useCallback, type ReactNode } from "react";
import MissionForm from "../components/MissionForm";
import MissionResult from "../components/MissionResult";
import type { MissionResponse } from "../types/mission";

export default function MissionPlannerPage({ mission, onMission }: { mission: MissionResponse | null; onMission: (mission: MissionResponse) => void }) {
    const handleMission = useCallback((next: MissionResponse) => onMission(next), [onMission]);
    return <PageFrame eyebrow="Mission design" title="Mission planner" description="Configure a mission envelope, generate a recommendation, and inspect the engineering trade-offs."><div className="planner-layout"><MissionForm onMissionGenerated={handleMission} /><MissionResult mission={mission} /></div></PageFrame>;
}

export function PageFrame({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children: ReactNode }) {
    return <main className="page-frame"><div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2><p>{description}</p></div></div>{children}</main>;
}
