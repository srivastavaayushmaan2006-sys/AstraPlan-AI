import { useState, type ReactNode } from "react";
import type { Route } from "../app/routing";

const items: Array<{ path: Route; label: string; icon: string }> = [
    { path: "/dashboard", label: "Dashboard", icon: "⌂" },
    { path: "/planner", label: "Mission planner", icon: "＋" },
    { path: "/visualization", label: "3D visualization", icon: "◎" },
    { path: "/history", label: "Mission history", icon: "◷" },
    { path: "/analytics", label: "Mission analytics", icon: "▥" },
    { path: "/reports", label: "Reports", icon: "▤" },
    { path: "/about", label: "About & docs", icon: "i" },
];

interface Props { route: Route; navigate: (path: Route) => void; children: ReactNode; }
export default function AppShell({ route, navigate, children }: Props) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const go = (path: Route) => { navigate(path); setMobileOpen(false); };
    return <div className={`app-shell app-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
        <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}><div className="sidebar-brand"><div className="brand-mark">AP</div>{!collapsed && <div><strong>ASTRAPLAN</strong><small>mission control</small></div>}</div><nav aria-label="Primary navigation">{items.map((item) => <button key={item.path} className={`nav-item ${route === item.path ? "active" : ""}`} onClick={() => go(item.path)}><span>{item.icon}</span>{!collapsed && item.label}</button>)}</nav><div className="sidebar-footer">{!collapsed && <><span className="status-dot" /> Simulation environment</>}<button className="collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label="Toggle sidebar">{collapsed ? "→" : "←"}</button></div></aside>
        <div className="app-main"><header className="mobile-header"><button onClick={() => setMobileOpen((value) => !value)} aria-label="Open navigation">☰</button><strong>ASTRAPLAN / {route.slice(1).toUpperCase()}</strong></header><div className="route-content">{children}</div></div>
    </div>;
}
