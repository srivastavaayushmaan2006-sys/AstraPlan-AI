# AstraPlan-AI architecture

## Runtime flow

```mermaid
flowchart LR
    Browser[React + TypeScript] -->|POST /api/v1| FastAPI[FastAPI app]
    FastAPI --> Planner[Mission planner]
    Planner --> Orbit[Orbital mechanics service]
    Planner --> Data[CSV vehicle/site datasets]
    Planner --> Score[Validation, weather, and scoring]
    FastAPI --> SQLite[SQLite mission repository]
    Browser --> Archive[Validated LocalStorage archive]
    Browser --> Three[React Three Fiber / Three.js globe]
    Browser -->|POST /api/v1/report/generate| PDF[ReportLab PDF service]
```

## Frontend

The React entry point is `frontend/src/main.tsx`; `App.tsx` owns browser-history routing, the current mission, and the in-memory history state. `AppShell.tsx` provides the application frame and navigation. Route-level pages live under `frontend/src/pages/`:

- `MissionPlannerPage` and its hooks/components create and display plans.
- `VisualizationPage` connects backend-authoritative orbital propagation to the Three.js globe.
- `HistoryPage` manages validated browser-local archive records.
- `AnalyticsPage` and `ReportsPage` consume the current archive.

`frontend/src/app/missionStore.ts` is the archive boundary. It validates every required `MissionResponse` field, nested score breakdown, and alternative before import or display. Archive format version 1 is preserved, legacy array archives remain readable, and storage failures leave the current session usable in memory while exposing a warning in the history page.

`frontend/src/services/` contains the Axios API clients. `frontend/src/types/mission.ts` documents the TypeScript API contracts. `EarthGlobe`, `Earth`, `OrbitRing`, and `MissionSatellite` implement the Three.js visualization; backend Cartesian coordinates are converted to Earth-radius scene units exactly once.

`frontend/src/pages/Home.tsx` and older component files are retained legacy code. They are not part of the current `App.tsx` route tree and are intentionally not deleted in this phase.

## Backend

`backend/app/main.py` creates the FastAPI application, strict JSON-safe validation-error handling, CORS middleware, health endpoint, and `/api/v1` router. The route modules expose:

- `POST /api/v1/mission/plan`: mission planning response.
- `POST /api/v1/orbit/calculate`, `/propagate`, and `/hohmann`: validated orbital calculations.
- `POST /api/v1/report/generate`: validated educational PDF report.
- `GET/POST /api/v1/missions` and `GET/DELETE /api/v1/missions/{id}`: additive mission repository endpoints.

`app/planners/mission_planner.py` coordinates orbital, vehicle, launch-site, weather, validation, and scoring services. `app/services/orbital_mechanics_service.py` implements the idealized two-body model. `app/services/report_service.py` builds the PDF with ReportLab; `app/schemas/report.py` bounds and validates report input before that service runs. Report text is escaped and invalid input returns HTTP 422 without exposing stack traces.

`app/services/mission_repository.py` is a small SQLite repository boundary. SQLite is convenient and free for local development, but its file may be ephemeral on free hosting: data can disappear after restarts, instance replacement, or redeployment. The repository is not a hosted durable database. Browser LocalStorage history is separate and is not synchronized with server-side SQLite.

The server-side mission CRUD routes are disabled by default through
`ASTRAPLAN_ENABLE_MISSION_CRUD=false`; this prevents an unauthenticated public
deployment from exposing a writable mission archive. Enabling the flag is intended
for a controlled local/private environment only. The browser archive remains
available without this server feature.

## Scientific assumptions

Orbital calculations use kilometres and seconds in API responses, Earth radius `6378.137 km`, and `mu = 398600.4418 km³/s²`. Eccentric `altitude_km` means periapsis altitude. The backend derives `a = (Rₑ + hₚ)/(1-e)` and propagates using Kepler’s equation. The Cartesian convention has zero RAAN and argument of periapsis; inclination is applied about the x-axis. The model excludes drag, J2, third-body effects, thrust, ephemerides, and operational constraints. Zero-altitude orbits are mathematical boundary cases, not sustainable Earth orbits.

## Development commands

From PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt

cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
python -m pytest tests -q

cd ..\frontend
npm ci
npm run lint
npm run build
```

The frontend uses `VITE_API_BASE_URL` and the backend uses `ASTRAPLAN_CORS_ORIGINS` and optional `DATABASE_URL`. No paid service or hosted database is required for local use.
