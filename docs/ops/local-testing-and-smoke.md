# Local Testing & Verification Runbook

## Local Stack (`build/docker-compose.yaml`)
```bash
# Database + repeatable local seed only
docker compose -f build/docker-compose.yaml up -d db flyway

# Full stack (Postgres 17 + Flyway + API on :5200 + Web on :8080)
docker compose -f build/docker-compose.yaml up --build

# Reset local database cleanly
docker compose -f build/docker-compose.yaml down -v
docker compose -f build/docker-compose.yaml up -d db flyway
```

`TeeTimeTally.Database/seeds/R__local_seed.sql` runs automatically **only** in local Compose (`FLYWAY_LOCATIONS=filesystem:/flyway/sql,filesystem:/flyway/seeds`) and aborts unless connected to `teetimetallydb`. See [`TeeTimeTally.Database/README.md`](../../TeeTimeTally.Database/README.md) for seeded accounts.

## Hot-Reload Individual Services
```bash
# Backend API
dotnet watch --project TeeTimeTally.API

# Frontend Web
npm --prefix TeeTimeTally.Web run dev
```

## Standard Verification Suite
```bash
dotnet build TeeTimeTally.sln
dotnet test TeeTimeTally.sln
npm --prefix TeeTimeTally.Web run lint:oxlint
npm --prefix TeeTimeTally.Web run build
```

## Manual Sanity Checks
- Hard-refreshing nested routes on `http://localhost:8080` returns `200 OK` (Caddy SPA fallback).
- Auth0 login, `/admin`, Scorecard, and Year-End Report load cleanly with no console errors.
- `GET /health` returns `{ "status": "healthy" }`.
