import { lazy, Suspense, useCallback, useState, type ReactNode } from "react";
import "./App.css";
import AppShell from "./components/AppShell";
import { useRoute } from "./app/routing";
import type { MissionResponse } from "./types/mission";
import { getStorageWarning, loadMissions, saveMission } from "./app/missionStore";
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const MissionPlannerPage = lazy(() => import("./pages/MissionPlannerPage"));
const VisualizationPage = lazy(() => import("./pages/VisualizationPage"));
const HistoryPage = lazy(() => import("./pages/HistoryPage"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
    const [route, navigate] = useRoute();
    const [history, setHistory] = useState<MissionResponse[]>(loadMissions);
    const [mission, setMission] = useState<MissionResponse | null>(() => loadMissions()[0] ?? null);
    const [storageWarning, setStorageWarning] = useState<string | null>(() => getStorageWarning());
    const onMission = useCallback((next: MissionResponse) => { setMission(next); setHistory(saveMission(next)); setStorageWarning(getStorageWarning()); }, []);
    const onHistoryChange = (next: MissionResponse[]) => { setHistory(next); setStorageWarning(getStorageWarning()); };
    const open = (next: MissionResponse) => { setMission(next); navigate("/planner"); };
    let page: ReactNode;
    if (route === "/dashboard") page = <DashboardPage history={history} navigate={navigate} />;
    else if (route === "/planner") page = <MissionPlannerPage mission={mission} onMission={onMission} />;
    else if (route === "/visualization") page = <VisualizationPage mission={mission} />;
    else if (route === "/history") page = <HistoryPage history={history} onOpen={open} onChange={onHistoryChange} storageWarning={storageWarning} />;
    else if (route === "/analytics") page = <AnalyticsPage history={history} />;
    else if (route === "/reports") page = <ReportsPage history={history} />;
    else if (route === "/about") page = <AboutPage />;
    else page = <NotFoundPage navigate={navigate} />;
    return <AppShell route={route} navigate={navigate}><Suspense fallback={<main className="page-frame"><section className="panel empty-panel"><div className="empty-icon">◎</div><h3>Loading mission-control module</h3><p>Preparing the requested workspace.</p></section></main>}>{page}</Suspense></AppShell>;
}
