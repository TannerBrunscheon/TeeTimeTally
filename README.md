# TeeTimeTally

[![Build](https://github.com/TannerBrunscheon/TeeTimeTally/actions/workflows/build.yml/badge.svg?branch=develop)](https://github.com/TannerBrunscheon/TeeTimeTally/actions/workflows/build.yml)
[![Post-Deploy Smoke (Test)](https://github.com/TannerBrunscheon/TeeTimeTally/actions/workflows/post-deploy-smoke.yml/badge.svg?branch=develop)](https://github.com/TannerBrunscheon/TeeTimeTally/actions/workflows/post-deploy-smoke.yml)
[![Railway Config IaC](https://github.com/TannerBrunscheon/TeeTimeTally/actions/workflows/railway-config.yml/badge.svg?branch=develop)](https://github.com/TannerBrunscheon/TeeTimeTally/actions/workflows/railway-config.yml)
[![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet)](TeeTimeTally.API/TeeTimeTally.API.csproj)
[![Vue 3](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs&logoColor=white)](TeeTimeTally.Web/package.json)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](TeeTimeTally.Database/README.md)
[![Live Test](https://img.shields.io/badge/test-teetimetallytest.up.railway.app-2ea44f)](https://teetimetallytest.up.railway.app)
[![Live Prod](https://img.shields.io/badge/prod-teetimetally.com-1B5E20)](https://teetimetally.com)

Monorepo for **TeeTimeTally** — golf group scoring, skins/CTH payout automation, and year-end reporting built on `.NET 10 LTS`, `FastEndpoints`, `Dapper`, `PostgreSQL`, `Flyway 13`, and `Vue 3`, hosted on Railway.

## Architecture (2 Services + PostgreSQL)

- `TeeTimeTally.API/` — `.NET 10 LTS` Web API (FastEndpoints + Dapper + Npgsql + OpenAPI/Scalar)
- `TeeTimeTally.Tests/` — `xUnit` test project for payout math, financial validation, reporting, and health probes
- `TeeTimeTally.Web/` — Vue 3 + TypeScript + Vite SPA (served statically by Caddy with SPA fallback and private `/api/*` proxying)
- `TeeTimeTally.Database/` — PostgreSQL migrations (`migrations/`) and local-only seeds (`seeds/`) managed by Flyway
- `build/` — Dockerfiles (`API`, `Web` + `Caddyfile`, `Flyway`) and `docker-compose.yaml` (Railway infra is defined in [`.railway/railway.ts`](.railway/railway.ts) and applied via GitHub Actions)
- `docs/` — [Documentation Hub](docs/README.md), [Architecture](docs/architecture.md), [Railway Setup](docs/deployment/railway-setup.md), and optional [ADRs](docs/decisions/README.md) (active work & proposals live in [GitHub Issues](https://github.com/TannerBrunscheon/TeeTimeTally/issues) and the [TeeTimeTally Project Board](https://github.com/users/TannerBrunscheon/projects/2))

## Branching Workflow

- **`develop`** (default branch) — integration branch deployed to Railway `test` (`https://teetimetallytest.up.railway.app`).
- **`main`** — production release branch deployed to Railway `prod` (`https://teetimetally.com`).

## Quick Start (Local Development)

```bash
# Full stack (Postgres 17 + Flyway + API on :5200 + Caddy Web on :8080)
docker compose -f build/docker-compose.yaml up --build

# Smoke test local Docker Compose or live environments
node scripts/smoke-test.mjs http://127.0.0.1:8080
node scripts/smoke-test.mjs https://teetimetallytest.up.railway.app
```

Or run services individually for fast hot-reload:

```bash
# Backend API (.NET 10)
dotnet watch --project TeeTimeTally.API

# Backend Tests
dotnet test TeeTimeTally.sln

# Frontend Web (Vue 3 + Vite)
cd TeeTimeTally.Web
npm ci
npm run dev
```
