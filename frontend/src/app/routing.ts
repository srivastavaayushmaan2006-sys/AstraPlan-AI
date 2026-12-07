import { useEffect, useState } from "react";

export type Route = "/dashboard" | "/planner" | "/visualization" | "/history" | "/analytics" | "/reports" | "/about" | "/404";

const routes: Route[] = ["/dashboard", "/planner", "/visualization", "/history", "/analytics", "/reports", "/about"];

function normalize(path: string): Route { return routes.includes(path as Route) ? path as Route : "/404"; }

export function useRoute(): [Route, (path: Route) => void] {
    const [route, setRoute] = useState<Route>(() => {
        if (window.location.pathname === "/") { window.history.replaceState({}, "", "/dashboard"); return "/dashboard"; }
        return normalize(window.location.pathname);
    });
    useEffect(() => {
        const onPop = () => setRoute(normalize(window.location.pathname));
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, []);
    const navigate = (path: Route) => { window.history.pushState({}, "", path); setRoute(path); window.scrollTo({ top: 0, behavior: "smooth" }); };
    return [route, navigate];
}
