# TeeTimeTally

Monorepo for TeeTimeTally — golf group scoring, skins/CTH payout automation, and year-end reporting.

## Architecture (2 Services + PostgreSQL)

- `TeeTimeTally.API/` — `.NET 10 LTS` Web API (FastEndpoints + Dapper + Npgsql + OpenAPI/Scalar)
- `TeeTimeTally.Web/` — Vue 3 + TypeScript + Vite SPA (served statically by Caddy with SPA fallback in production)
- `TeeTimeTally.Database/` — PostgreSQL migrations and seeds (Flyway)
- `build/` — Dockerfiles (`API`, `Web` + `Caddyfile`, `Flyway`), `docker-compose.yaml`, and Railway manifests
- `docs/` — [Modernization Runbook](docs/modernization-plan.md) and [Deployment & Handoff Plan](docs/deployment-plan.md)

## Quick Start (Local Development)

```bash
# Full stack (Postgres 17 + Flyway + API on :5200 + Web on :8080)
docker compose -f build/docker-compose.yaml up --build
```

Or run services individually for fast hot-reload:

```bash
# Backend API
dotnet watch --project TeeTimeTally.API

# Frontend Web
cd TeeTimeTally.Web
npm ci
npm run dev
```
