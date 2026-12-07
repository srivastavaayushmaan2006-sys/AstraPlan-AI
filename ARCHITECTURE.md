# Architecture

```mermaid
flowchart LR
    UI[React + TypeScript] -->|POST /mission/plan| API[FastAPI]
    API --> Planner[Mission planner]
    Planner --> Orbit[Orbit service]
    Planner --> Vehicles[Vehicle service + CSV]
    Planner --> Sites[Site service + CSV]
    Planner --> Weather[Simulated weather]
    Planner --> Score[Scoring service]
    API -->|typed mission object| UI
    UI --> Earth[React Three Fiber Earth scene]
    UI -->|POST /report/generate| PDF[ReportLab PDF]
```

## Frontend

`Home.tsx` owns generated mission state. `MissionForm` sends requests through `useMissionPlanner` and `missionService`; `MissionResult`, `MissionAnalytics`, and `EarthGlobe` receive the typed response. Axios reads the public `VITE_API_BASE_URL` configuration or uses the local API default.

`EarthGlobe` owns the Canvas, lighting, stars, controls, and fallbacks. `Earth` loads the local texture with sRGB handling and rotates the texture plus launch marker. `latLonToVector3` converts mission coordinates to a sphere point. The orbit ring and satellite are visual planning cues, not orbital propagation.

## Backend

`app/main.py` creates FastAPI, local-development CORS, `/api/v1`, and `/health`. `POST /mission/plan` calls `planners/mission_planner.py`, which coordinates orbit, vehicle, launch-site, weather, validation, and scoring services. `schemas/mission.py` declares the full detailed response so FastAPI does not filter fields needed by React.

The vehicle service reads project CSV data. It excludes candidates without sufficient selected-orbit capacity or target-orbit support, then ranks compatible candidates using explicit payload, orbit, reliability, cost, and reuse score components. Mission scoring combines budget fit, dataset reliability, and simulated weather. These are educational planning indicators, not certified calculations.

## Error handling and external data

Invalid feasibility returns an error object; the form displays it inline. Canvas/texture failures display a fallback rather than taking down the dashboard. ReportLab text is escaped before PDF paragraph rendering. Local CSVs drive planning. NASA client code exists separately and is not used for recommendation; its public demo key is intentionally not a secret.
