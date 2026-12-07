# AstraPlan-AI

AstraPlan-AI is an independent educational space-mission planning and visualization application. It accepts a mission type, payload mass, and budget; ranks candidate launch vehicles from the project dataset; explains the recommendation; and presents the result with an interactive 3D Earth view.

It is a software portfolio project, not a flight-design, launch-operations, procurement, or safety system. It is not affiliated with or endorsed by NASA, SpaceX, or any launch provider.

## Objectives

- Demonstrate a typed React/FastAPI application with a clear API boundary.
- Show transparent, dataset-driven recommendation and scoring logic.
- Present mission results in a usable aerospace-dashboard interface.
- Provide an interactive Three.js visualization that consumes mission coordinates and orbit data.

## Features

- Mission recommendation for Earth Observation, Communication, and Navigation scenarios.
- Payload capacity, remaining-capacity, utilization, cost, reliability, and orbit-compatibility indicators.
- Explainable recommendation reasons and ranked alternatives.
- Budget and weather-aware mission score.
- Mission analytics dashboard and educational feasibility indicator.
- Interactive textured Earth, launch marker, orbit ring, animated satellite, atmosphere, stars, and camera controls.
- PDF educational mission report.
- Validated orbital-mechanics API for Keplerian calculations, propagation, and Hohmann transfers.
- Optional SQLite mission repository with additive CRUD endpoints.
- Multi-page mission-control workspace with Dashboard, Mission Planner, 3D Visualization, Mission History, Analytics, Reports, and About/Documentation routes.
- Browser-local mission history with reopen flow and report-center selection.
- Restricted development CORS configuration and `/health` endpoint.

## Technology stack

- Backend: Python, FastAPI, Pydantic, pandas, ReportLab.
- Frontend: React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei.
- Data: project-maintained CSV launch-vehicle and launch-site datasets.

## Architecture

The React client sends a mission request to `POST /api/v1/mission/plan`. FastAPI delegates to separate orbit, vehicle, launch-site, weather, validation, and scoring services. The returned typed mission object drives the results cards, analytics, Earth visualization, and optional PDF request.

See [ARCHITECTURE.md](ARCHITECTURE.md) for implementation details.

## Application routes

| Route | Purpose |
| --- | --- |
| `/dashboard` | Mission-control overview, activity, and quick actions |
| `/planner` | Mission inputs, generation, recommendation, and score details |
| `/visualization` | Dedicated Earth, orbit, satellite, and visualization controls |
| `/history` | Reopen locally saved mission studies |
| `/analytics` | Score trends, mission analytics, and vehicle comparison |
| `/reports` | Select a saved mission and download its PDF brief |
| `/about` | Architecture, methodology, data sources, and disclaimer |

The frontend uses browser history navigation with a dashboard redirect from `/` and a dedicated not-found state. Mission history is stored in `localStorage` under the `astraplan:mission-history` key; no mission history is sent to a third party.

## Repository layout

```text
backend/
  app/api/             FastAPI routes
  app/services/        recommendation, scoring, weather, report services
  app/planners/        mission orchestration
  app/schemas/         API response models
  data/                project-maintained CSV datasets
  tests/               service tests
frontend/
  src/components/      dashboard, Earth, reporting UI
  src/services/        API clients
  src/types/           shared frontend contracts
  public/textures/     local Earth texture
```

## Local setup

### Backend

Use Python 3.13 or a compatible interpreter.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The health check is available at `http://127.0.0.1:8000/health`.

### Orbital and mission-history API

The existing planner remains available at `POST /api/v1/mission/plan`. Additional endpoints are additive:

- `POST /api/v1/orbit/calculate`
- `POST /api/v1/orbit/propagate`
- `POST /api/v1/orbit/hohmann`
- `POST`, `GET` `/api/v1/missions`
- `GET`, `DELETE` `/api/v1/missions/{mission_id}`

Orbital responses include units, model assumptions, and educational warnings. The built-in mission repository uses SQLite by default through `DATABASE_URL=sqlite:///./astraplan.db`; the repository boundary is designed for a future PostgreSQL adapter.

### Frontend

```powershell
cd frontend
npm ci
npm run dev
```

The development UI runs at `http://127.0.0.1:5173` by default.

## Configuration

Copy `.env.example` for public frontend configuration only:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Every `VITE_*` value is embedded in the browser build. Never store API keys, tokens, passwords, or other secrets there. NASA client requests intentionally use the public, rate-limited `DEMO_KEY`; a production integration needing a private key must use a server-side proxy.

## API

### `POST /api/v1/mission/plan`

```json
{
  "mission_type": "Earth Observation",
  "payload_mass": 400,
  "budget": 100000000
}
```

Returns either a detailed mission object or `{ "status": "...", "errors": ["..."] }`. The detailed response includes the selected vehicle, alternative vehicles, payload/cost metrics, score breakdown, launch site, weather assessment, and visualization coordinates.

### `POST /api/v1/report/generate`

Accepts a generated mission object and returns an `application/pdf` educational report.

## Testing and checks

```powershell
cd frontend
npm run build
npm run lint

cd ..\backend
..\.venv\Scripts\python.exe -m pytest tests -q
```

See [FINAL_AUDIT.md](FINAL_AUDIT.md) for executed results.

## Deployment notes

- Build the frontend with `npm run build` and serve `frontend/dist` from a static host.
- Run FastAPI with a process manager suitable for the host, for example `python -m uvicorn app.main:app --host 0.0.0.0 --port 8000`.
- Replace the two development-only origins in `backend/app/main.py` with explicit production frontend origins before deployment.
- Keep `/textures/earth.jpg` in the built static output; Vite copies it from `public/`.
- Add HTTPS, authentication/authorization as needed, server-side rate limiting, and dependency monitoring before public production use.

## Screenshots

Screenshots are intentionally not included. Add verified captures before a portfolio presentation: mission form/empty state, generated recommendation/analytics, Earth visualization, and downloaded report.

## Limitations and future work

- Vehicle, cost, reliability, site, and weather values are project-dataset estimates, not verified operational data.
- Weather is simulated; no real-time weather feed is used for mission decisions.
- The local Earth texture has unverified provenance and must be replaced or documented before redistribution.
- Future work: provenance-backed data ingestion, server-side API proxying, authentication, rate limits, integration tests, and visual regression testing.

## Attribution and notices

Read [ASSET_CREDITS.md](ASSET_CREDITS.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md) before redistribution or deployment.
