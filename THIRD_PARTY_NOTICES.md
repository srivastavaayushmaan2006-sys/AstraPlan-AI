# Third-Party Notices

Reviewed: 2026-11-26. This is a focused notice inventory for direct project
dependencies. The lockfiles remain the authoritative record of resolved
transitive packages and their license metadata.

## Frontend

| Component | License |
| --- | --- |
| React and React DOM | MIT |
| Three.js | MIT |
| @react-three/fiber | MIT |
| @react-three/drei | MIT |
| Axios | MIT |
| Vite and @vitejs/plugin-react | MIT |
| Tailwind CSS and @tailwindcss/vite | MIT |
| TypeScript | Apache-2.0 |
| Oxlint | MIT |

## Backend

| Component | License |
| --- | --- |
| FastAPI | MIT |
| Pydantic | MIT |
| Uvicorn | BSD-3-Clause |
| pandas | BSD-3-Clause |
| NumPy | BSD-3-Clause |
| SciPy | BSD-3-Clause |
| scikit-learn | BSD-3-Clause |
| Requests | Apache-2.0 |
| python-dotenv | BSD-3-Clause |
| ReportLab (used by the report endpoint) | BSD-style license |

Use each dependency under its distributed license and retain any required
copyright and license texts when redistributing. Confirm all transitive
dependency notices from `frontend/package-lock.json` and the Python deployment
environment as part of a release process; no complete Python lockfile exists
in this repository.

## External services

- NASA Open APIs: observe the published authentication and rate limits.
  `DEMO_KEY` is limited to 30 requests per IP per hour and 50 per IP per day;
  see [NASA API authentication and limits](https://api.nasa.gov/assets/html/authentication.html).
- NASA Image and Video Library and GIBS: follow item-specific source credits
  and NASA media/brand guidance listed in `ASSET_CREDITS.md`.
- No third-party logo, model, font, or commercial image is knowingly used in
  the running application. The unverified local assets are explicitly flagged
  in `ASSET_CREDITS.md`.
