# Interview Guide

## Concise project pitch

AstraPlan-AI is an educational full-stack mission-planning dashboard. It turns a mission type, payload, and budget into an explainable, dataset-driven vehicle recommendation, analytical summary, interactive Earth visualization, and PDF report. It is not affiliated with NASA, SpaceX, or any launch provider and is not for operational decisions.

## Technical story

- React/TypeScript owns dashboard state; FastAPI coordinates modular Python services; CSVs provide reproducible local inputs.
- The planner selects an orbit, ranks compatible vehicles, performs a budget check, selects a site, simulates weather, scores the result, and returns a typed response.
- A candidate must have positive capacity for the selected orbit, meet the payload request, and list the orbit as supported. Ranking uses payload, orbit, reliability, cost, and reuse values from the project data.
- The score is a transparent educational indicator based on budget fit, selected reliability estimate, and simulated weather.
- React Three Fiber loads a local texture, adds lighting/atmosphere/stars, maps latitude/longitude to the sphere, and adds lightweight orbit/satellite visuals.
- A key debugging fix aligned the FastAPI response schema with the detailed planner result; otherwise FastAPI can remove fields expected by React. The white globe was caused by an untextured sphere being rendered instead of the existing textured Earth component.

## Questions and suggested answers

1. **Why FastAPI?** Typed validation, clear route definitions, and a lightweight Python service boundary.
2. **How do you prevent contract drift?** Keep Pydantic response models and TypeScript interfaces aligned; add API integration tests next.
3. **How are incompatible vehicles handled?** The ranker excludes insufficient-capacity or unsupported-orbit records.
4. **Is this a trained AI model?** No; the current planner is deterministic, explainable, and dataset-driven.
5. **What makes it explainable?** Payload margin, utilization, reliability, cost, reasons, score parts, and alternatives are explicit response fields.
6. **How do coordinates reach the globe?** Degrees are converted to spherical coordinates just above the Earth mesh.
7. **Why local textures?** Reliable rendering without CORS/network dependence; provenance still needs documentation.
8. **How do you handle WebGL failures?** Canvas fallback and a texture error boundary keep the rest of the page available.
9. **Does the orbit use orbital elements?** No; it is intentionally a visual cue, not a propagated trajectory.
10. **How is budget feasibility shown?** Estimated dataset cost divided by user budget, with remaining or overrun shown in analytics.
11. **Is weather live?** No; it is currently simulated and disclosed as such.
12. **How are frontend secrets avoided?** `VITE_*` variables are public; private API keys require a server-side proxy.
13. **How is PDF content protected?** Report values are escaped before entering ReportLab paragraph markup.
14. **What would you add next?** Provenance-backed data, server-side credential proxies, auth, rate limits, integration tests, and visual regression checks.
15. **What was the central debugging lesson?** Inspect rendering wiring and assets before changing dependency versions.

## Honest limitations

Do not describe project metrics as real-time, verified, or flight-certified. Vehicle/site data is local project data, weather is simulated, and the visualization is not an operations tool.
