# AstraPlan-AI engineering audit

## Status

This file distinguishes historical verification from the current working-tree state. The results below are historical records from the audit dated 2026-11-26; they are not a claim that those commands have been rerun after subsequent changes.

| Check | Historical result | Current status |
| --- | --- | --- |
| Frontend `npm.cmd run build` | Passed | Rerun before release |
| Frontend `npm.cmd run lint` | Passed | Rerun before release |
| Backend pytest | Passed: 7 tests | Rerun; suite has since expanded |
| `GET /health` | Passed | Rerun against the intended deployment |
| Valid mission request | Passed | Rerun as an API smoke test |
| `POST /report/generate` | Passed: HTTP 200 PDF | Rerun with report validation cases |

The repository must not describe these historical results as current verification. Record new command output and dates here only after actually executing the checks.

## Current architecture and risks

- The active UI is the `App.tsx` route tree with `AppShell` and route-level pages. `Home.tsx` is retained legacy code and is not the active entry route.
- Mission history is a validated browser-local archive under `astraplan:mission-history`. It is separate from the backend repository.
- The backend repository uses local SQLite. SQLite is suitable for local development, but a free-host filesystem may be ephemeral and server-side records may disappear after restart or redeploy.
- Reports are educational PDFs generated locally by ReportLab. The report endpoint validates bounded input and returns controlled 422 responses for malformed requests.
- Orbital results are idealized two-body calculations, not flight-dynamics guidance. Dataset costs, reliability, weather, and vehicle information are planning estimates.
- Current hosting must remain compatible with a $0 recurring-cost deployment. No paid database, API, or infrastructure is required by the application.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the component map, API contract, PowerShell setup, orbital assumptions, and free-hosting limitations.

## Stabilization findings and resolution status

| Finding | Resolution | Status |
| --- | --- | --- |
| Orbital and mission CRUD routes lacked documented response schemas | Added typed Pydantic response envelopes and `MissionRecord`; retained Hohmann aliases | Resolved in working tree |
| Invalid orbital requests could leave old visualization results visible | Analysis and propagation state are cleared before each run and on failure | Resolved in working tree |
| Report input and nested report values required bounded validation | Added strict finite/range, nested, size, and collection validation with regression tests | Resolved in working tree |
| Report output omitted score, warnings, alternatives, and detailed orbital context | PDF now includes those sections with escaped text and readable tables | Resolved in working tree |
| Mission archive accepted incomplete records | Full mission, score-breakdown, alternative, range, and archive-version validation is enforced | Resolved in working tree |
| Fast Refresh warning came from exporting `useRoute` beside `AppShell` | Moved routing hook and route type to `frontend/src/app/routing.ts` | Resolved in working tree |
| Backend and npm security verification had environment limitations | Backend verification now runs in `.venv314`; npm audit endpoint/cache access remains unavailable | Partially verified |

## Current verification record

Executed during the stabilization pass:

- `npm.cmd run lint`: passed with no lint warnings.
- `npm.cmd run build`: passed; Vite reports the existing Visualization chunk is larger than 500 kB.
- `git diff --check`: passed.
- `.\.venv314\Scripts\python.exe -m pytest -q`: passed, 46 tests passed and 1 warning in 4.74 seconds using Python 3.14.6. Dependencies installed successfully in `.venv314`.
- The original `.venv` remains unusable because it references an inaccessible Python 3.13 installation. `.venv314` is the currently working backend test environment.
- `npm.cmd audit --registry=https://registry.npmjs.org`: not completed; the audit endpoint returned an error and npm could not write its cache log.

Backend test verification is current for `.venv314`. Dependency-vulnerability clearance remains unavailable until npm audit can reach the registry.

## High-priority validation follow-up — 2026-12-07

The mission-planning request now uses a dedicated Pydantic contract. Mission types
and target-orbit values are enumerated, payload mass and budget are finite and
bounded, and response models constrain finite numeric ranges, coordinates, scores,
alternatives, and text collection sizes. Non-JSON numeric values and numeric
strings/booleans in request numeric fields are rejected with HTTP 422.

Report request validation now covers the previously omitted top-level numeric
fields `payload_capacity_kg`, `payload_margin_kg`, and `payload_utilization`, in
addition to its existing nested orbital, score, and alternative validation.

Verification performed with the existing `.venv314` environment:

- `\.venv314\Scripts\python.exe -m pytest -q`: **65 passed, 1 warning** in 1.36 seconds.
- `npm.cmd run lint` from `frontend`: **passed**.
- `npm.cmd run build` from `frontend`: **passed**. Vite retained the existing warning
  that the visualization chunk is larger than 500 kB after minification.
- `git diff --check`: **passed** (exit code 0). Git still reports the configured
  CRLF-to-LF normalization notice for `backend/app/api/v1/mission.py`; this is a
  line-ending policy notice, not a whitespace error.

The initial root-level npm invocation was not a project failure: the scripts are
declared in `frontend/package.json`, so the successful commands were run there. The
`.venv314` interpreter required the existing environment's elevated access path in
this session; it was not recreated or changed.

The two high-priority findings are resolved by the current validation implementation.

## Final targeted engineering pass — 2026-12-07

- Launch-site selection now filters by both target-orbit support and the selected
  vehicle's listed site compatibility. No compatible site returns an explicit
  planning failure instead of an incompatible recommendation.
- Server-side mission CRUD is disabled by default through
  `ASTRAPLAN_ENABLE_MISSION_CRUD=false`; the browser LocalStorage archive remains
  unaffected. CRUD can be enabled explicitly for controlled local/private use.
- Frontend archive validation now accepts the implemented vehicle-score range of
  0–105, matching backend response and report validation. Mission score remains
  bounded at 0–100.
- README and architecture documentation now distinguish browser-local persistence
  from optional, potentially ephemeral SQLite persistence.

Verification for this pass: backend `72 passed, 1 warning`; frontend lint passed;
frontend production build passed with the existing large visualization-chunk
warning; `git diff --check` passed. npm audit remains unverified because the npm
advisory endpoint was unavailable in the test environment.
