# Security Notes

## Secrets and configuration

- Do not commit `.env` files, private keys, tokens, or credentials. The root
  `.gitignore` excludes common local secret files.
- `VITE_*` variables are public build-time configuration and are embedded in
  the frontend bundle. They must never contain a secret. AstraPlan-AI uses
  NASA's public `DEMO_KEY` in the browser; it is rate-limited and is not a
  substitute for a production credential.
- A production NASA integration that needs its own key must use a backend
  proxy. Store the key only in the server's secret manager or non-committed
  server environment.

## Current application boundary

- The FastAPI CORS allow-list is limited to the two local Vite development
  origins. Set an explicit production origin allow-list before deployment;
  do not use `*` with credentials.
- The application collects mission inputs (mission type, payload mass, and
  budget) and makes public NASA API requests. It does not implement accounts,
  authentication, or intentional storage of personal data.
- This project is an educational simulation, not an operational launch system.
  A production deployment needs authentication, authorization, request rate
  limiting, audit logging, HTTPS, dependency monitoring, and server-side API
  proxies for credentialed third-party services.

## Reporting

Do not file security-sensitive reports in public issues. Contact the project
maintainer privately with the affected version, reproduction steps, and impact.
