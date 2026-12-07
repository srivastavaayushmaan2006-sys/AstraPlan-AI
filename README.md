# AstraPlan-AI

Educational mission-planning software that combines a typed FastAPI backend, a React mission-control interface, explainable launch-vehicle recommendations, and an interactive idealized orbital visualization.

> AstraPlan-AI is a software engineering and aerospace-education project. It is not a flight-design, launch-operations, procurement, safety-critical, or real-time mission-control system. It is not affiliated with or endorsed by NASA, SpaceX, or any launch provider.

## Screenshots

No verified product screenshots are currently committed to the repository. The existing image assets are application artwork, a local Earth texture, and starter assets; they are not substitutes for product captures.

For a portfolio presentation, capture and add verified screenshots of:

1. Dashboard and mission-planner empty state.
2. Generated mission recommendation with score breakdown and alternatives.
3. 3D Earth/orbit visualization with the orbital analysis panel.
4. Mission History with an imported or reopened local archive record.
5. Reports page showing a generated PDF download flow.

Do not add screenshots until their provenance and redistribution rights are clear. See [ASSET_CREDITS.md](ASSET_CREDITS.md).

## Live demo

No live demo URL was verified from the repository during this review. `https://astra-plan-ai.vercel.app` appears in the example CORS configuration as a possible frontend origin; that configuration entry does not establish that the deployment is active or current.

## Why this project exists

Mission planning is a useful systems-engineering problem because it connects requirements, vehicle capability, orbit selection, launch-site constraints, weather assessment, scoring, and technical communication. AstraPlan-AI presents those relationships in a transparent, inspectable application rather than hiding the recommendation behind an opaque model.

The project demonstrates:

- A typed frontend/backend API boundary.
- Pydantic validation and documented response schemas.
- Explainable, dataset-driven recommendation logic.
- Orbital mechanics calculations with explicit units and assumptions.
- A Three.js visualization that consumes backend-authoritative orbital positions.
- Defensive report generation and browser-local mission archiving.

## Implemented features

- Mission planning for Earth Observation, Communication, Navigation, Science, ISS Cargo, Crew, Technology Demonstration, Weather, Military, and Deep Space request categories.
- Candidate launch-vehicle ranking using project-maintained CSV data.
- Payload capacity, remaining capacity, utilization, cost, reliability, reusability, orbit compatibility, score breakdown, reasons, and warnings.
- Launch-site selection from project data, including coordinates and vehicle compatibility.
- Simulated weather assessment and mission scoring.
- Orbital calculation, propagation, and Hohmann-transfer API endpoints.
- Interactive Earth, atmosphere, stars, launch marker, orbit path, satellite, camera controls, and orbital analysis panel.
- PDF educational mission reports with validated mission and orbital inputs.
- Browser-local mission history with validated import/export and storage-failure handling.
- Optional SQLite mission repository for controlled local/private use; server-side CRUD is disabled by default.
- Dashboard, planner, visualization, history, analytics, reports, and about/documentation routes.
- Health endpoint and development CORS configuration.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, Axios |
| Visualization | Three.js, React Three Fiber, Drei |
| Backend | Python, FastAPI, Pydantic, Uvicorn |
| Data and analysis | pandas, NumPy, SciPy, scikit-learn, project CSV datasets |
| Reports | ReportLab |
| Persistence | Browser `localStorage`; optional local SQLite repository |
| Testing and quality | pytest, Oxlint, TypeScript/Vite production build |

The recommendation engine is dataset-driven and rule/scoring based. It is not a trained machine-learning model.

## System architecture

```mermaid
flowchart LR
    User[User] --> UI[React + TypeScript UI]
    UI --> Client[Axios API clients]
    Client --> API[FastAPI /api/v1]

    API --> Planner[Mission planner]
    Planner --> Validation[Mission validation]
    Planner --> Vehicles[Vehicle CSV dataset]
    Planner --> Sites[Launch-site CSV dataset]
    Planner --> Orbit[Orbital mechanics service]
    Planner --> Weather[Simulated weather service]
    Planner --> Scoring[Scoring service]

    API --> Report[ReportLab PDF service]
    API --> SQLite[(Optional local SQLite)]

    UI --> Archive[(Validated browser LocalStorage)]
    UI --> Globe[React Three Fiber / Three.js globe]
    Orbit --> Globe
```

The application entry point is `frontend/src/main.tsx`. `App.tsx` owns the current mission, browser-history routing, and in-memory state. `AppShell.tsx` provides the application frame. The backend entry point is `backend/app/main.py`, which mounts the versioned API under `/api/v1`.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the implementation-level component map.

## Mission-planning workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as React planner
    participant API as FastAPI
    participant Planner as Mission planner
    participant Data as CSV datasets
    participant Browser as LocalStorage

    User->>UI: Enter mission type, payload, and budget
    UI->>API: POST /api/v1/mission/plan
    API->>Planner: Validate and plan request
    Planner->>Data: Load vehicle and launch-site candidates
    Planner->>Planner: Check orbit, payload, budget, weather, and scoring rules
    Planner-->>API: Typed mission response or controlled errors
    API-->>UI: Recommendation, alternatives, metrics, and warnings
    UI->>Browser: Validate and save mission archive record
    UI->>UI: Render analytics, report actions, and orbital visualization
```

## Orbital mechanics model

The backend uses an idealized two-body Keplerian model with Earth parameters:

- API distances: kilometres; API time: seconds.
- Earth radius: `R_e = 6378.137 km`.
- Gravitational parameter: `mu = 398600.4418 km^3/s^2`.
- `altitude_km` means altitude above the spherical Earth surface.
- For eccentric requests, `altitude_km` is the periapsis altitude.
- Semi-major axis: `a = (R_e + h_p) / (1 - e)`.
- Radius at true anomaly `nu`: `r = a(1 - e^2) / (1 + e cos(nu))`.
- Velocity magnitude: `v = sqrt(mu(2/r - 1/a))`.
- Specific orbital energy: `epsilon = -mu/(2a)`.
- Period: `T = 2 pi sqrt(a^3/mu)`.
- Propagation advances mean anomaly and solves Kepler's equation `M = E - e sin(E)` using safeguarded numerical iteration.

The Cartesian convention uses zero right ascension of the ascending node and zero argument of periapsis. Inclination is applied about the x-axis. The frontend uses the backend's propagated `position_km` and applies one consistent visual scale; it does not recompute the physical orbit independently.

This model excludes atmospheric drag, J2 and other geopotential perturbations, third-body effects, thrust arcs, ephemerides, attitude dynamics, launch windows, regulatory constraints, and operational weather. A zero-altitude orbit is accepted only as a mathematical boundary case; it is not a physically sustainable Earth orbit.

## Backend API overview

The FastAPI documentation is available at `http://127.0.0.1:8000/docs` when the backend is running.

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Service health check |
| `GET /api/v1/mission/status` | Planner status |
| `POST /api/v1/mission/plan` | Generate a validated mission recommendation |
| `POST /api/v1/orbit/calculate` | Calculate orbital metrics |
| `POST /api/v1/orbit/propagate` | Propagate an idealized Keplerian orbit |
| `POST /api/v1/orbit/hohmann` | Calculate a Hohmann transfer |
| `POST /api/v1/report/generate` | Generate an educational PDF report |
| `POST/GET/DELETE /api/v1/missions...` | Optional SQLite mission CRUD |

Orbital responses include units, assumptions, warnings, radius, velocity, orbital period, energy, and propagated Cartesian position where applicable. Hohmann responses use canonical `delta_v_1_km_s`, `delta_v_2_km_s`, `total_delta_v_km_s`, `transfer_semi_major_axis_km`, and `transfer_time_s` fields while retaining legacy delta-v aliases for compatibility.

The planner request shape is:

```json
{
  "mission_type": "Earth Observation",
  "payload_mass": 400,
  "budget": 100000000
}
```

The report endpoint accepts a validated mission/report structure and returns `application/pdf`. Invalid numeric strings, booleans in numeric fields, non-finite values, malformed nested objects, out-of-range values, and oversized inputs return HTTP 422 rather than silently creating a report from arbitrary defaults.

## Frontend visualization

`VisualizationPage` requests orbital analysis and propagation from the backend. `EarthGlobe`, `OrbitRing`, and `MissionSatellite` use the same coordinate convention:

1. The backend computes the physical Cartesian position in kilometres.
2. The frontend converts kilometres to scene units using the Earth-radius scale.
3. The satellite preserves the physical radial magnitude.
4. Eccentric orbit paths use periapsis/apoapsis geometry from the returned orbital elements.

If propagation data is unavailable, the visualization uses a clearly limited local fallback animation rather than presenting it as backend-derived telemetry. The visualization is a model explorer, not live tracking.

## Local setup on Windows PowerShell

### 1. Create the Python environment

From the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
```

If PowerShell blocks script activation, use the Python executable directly or adjust the user-scoped execution policy according to your local security policy.

### 2. Configure the environment

FastAPI reads `ASTRAPLAN_*` and `DATABASE_URL` from the process environment. The
startup command below explicitly loads the repository-root `.env` file through
Uvicorn. Vite does not load a root `.env` when started from `frontend/`; it
loads `frontend/.env`, `frontend/.env.local`, and the other Vite-supported
environment files from that project directory.

Create the backend environment file at the repository root:

```powershell
Copy-Item .env.example .env
```

The important local values are:

```text
ASTRAPLAN_CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
DATABASE_URL=sqlite:///./astraplan.db
ASTRAPLAN_ENABLE_MISSION_CRUD=false
```

Frontend `VITE_*` values are embedded into the browser build and must never contain secrets. The NASA client uses the public, rate-limited `DEMO_KEY`; private credentials should not be placed in frontend environment variables.

Create the frontend environment file separately:

```powershell
Copy-Item frontend\.env.example frontend\.env.local
```

Set this value in `frontend\.env.local`:

```text
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

The root `.env` is not
automatically read by Vite.

### 3. Start the backend

```powershell
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload --env-file ..\.env
```

Backend URLs:

- Health: `http://127.0.0.1:8000/health`
- OpenAPI UI: `http://127.0.0.1:8000/docs`

### 4. Start the frontend

In a second PowerShell window:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`.

## Automated checks

Backend tests use the development requirements:

```powershell
cd backend
..\.venv\Scripts\python.exe -m pytest -q
```

Frontend checks:

```powershell
cd frontend
npm run lint
npm run build
```

Run `git diff --check` before committing. Historical verification notes are maintained in [FINAL_AUDIT.md](FINAL_AUDIT.md); they should not be interpreted as a substitute for rerunning the checks on the current checkout.

## Free-hosting and persistence limitations

The application is designed to remain usable with zero recurring infrastructure cost:

- The frontend is a static Vite build and does not require a paid service.
- The backend uses local computation and project data; no paid API is required for core planning or orbital features.
- Browser mission history uses device-local `localStorage` and is not synchronized across browsers or users.
- SQLite is suitable for local development and controlled demonstrations, but free hosting filesystems may be ephemeral. Server-side records can disappear after restarts, instance replacement, or redeployment.
- Server-side mission CRUD is disabled by default. Enable `ASTRAPLAN_ENABLE_MISSION_CRUD=true` only for a private or deliberately controlled deployment.
- External NASA endpoints are optional supporting integrations and may be rate-limited or unavailable; they are not required for the core planner.

## Scientific and product limitations

- Vehicle, cost, reliability, launch-site, and weather values are illustrative project data, not authoritative operational data.
- Weather is simulated; the system does not provide real-time launch weather.
- The orbital model is educational and does not provide flight-dynamics-quality predictions.
- No atmospheric, geopotential, third-body, thrust, ephemeris, regulatory, range-safety, or launch-window model is implemented.
- No authentication, authorization, public multi-user archive, or server-side durable database is included in the default free configuration.
- Manual browser testing is still appropriate for WebGL rendering, report download behavior, responsive layouts, and localStorage restrictions.

## Future improvements

Potential next steps, clearly outside the current implementation, include:

- Provenance-backed launch-vehicle and launch-site data with update metadata.
- A documented source and license for the Earth texture and any redistributed media.
- Optional server-side proxying for external data services.
- Authentication and authorization before enabling shared mission CRUD.
- Durable storage when a deployment budget and operational requirements justify it.
- Higher-fidelity propagation and validated ephemeris inputs.
- API integration, browser, visual-regression, and accessibility test coverage.
- Visualization code splitting and performance optimization for large WebGL bundles.

## License and acknowledgments

This project is released under the [MIT License](LICENSE). Review [ASSET_CREDITS.md](ASSET_CREDITS.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md) before redistribution or deployment.

The project uses open-source Python and JavaScript/TypeScript libraries, project-maintained CSV datasets, and optional NASA client integrations. NASA and launch-provider names are used for factual or educational reference only; no endorsement is implied.
