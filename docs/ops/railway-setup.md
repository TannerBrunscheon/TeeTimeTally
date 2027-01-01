# Railway Setup & Environment Registry

## Hard Environment Boundaries
- **Production (`prod`) is strictly off-limits to agents.** No agent queries, dumps, or mutations against Railway `prod` or production Postgres without explicit user confirmation (guarded by `.agents/hooks.json` + `.agents/scripts/pre-tool-guard.py`).
- **All agent development and verification runs in Local Docker Compose or Railway `test`.**

## Services (`.railway/railway.ts`)
| Service | Source / Builder | Notes |
| :--- | :--- | :--- |
| `UI` | `DOCKERFILE` (`/build/Dockerfiles/Web.Dockerfile`, `node:26-alpine` → `caddy:2-alpine`) | Serves Vue 3 SPA; proxies `/api/*` via `API_INTERNAL_URL=http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080`; `healthcheck: /healthz`; emits `/version.json` (`no-store`); enforced CSP & security headers; custom domain `teetimetally.com` in `prod` |
| `API` | `DOCKERFILE` (`/build/Dockerfiles/API.Dockerfile`) | `.NET 10 LTS`, `healthcheck: /health` (rate-limit exempt), per-IP rate limiting (`120/min` global, `60/min` `/api/health`), JSON console logging outside Development, `numReplicas = 1`, private endpoint `teetimetally` |
| `Flyway` | `DOCKERFILE` (`/build/Dockerfiles/Flyway.Dockerfile`), `start: flyway migrate` | Watches `/TeeTimeTally.Database/migrations/**` and `Flyway.Dockerfile`; `restartPolicyType: NEVER`; runs `migrations/` (`V1`–`V5`) only (never `seeds/`) |
| `Database` | `ghcr.io/railwayapp-templates/postgres-ssl:18` | `500 MB` (`test`) / `1 GB` (`prod`) volume (`slave-volume`), private endpoint `postgres` |

- `test` tracks `develop` with `sleepApplication: true` and `checkSuites: true`.
- `prod` tracks `main`, always awake (`sleepApplication` omitted for `API`, `UI`, `Database`), with `checkSuites: true`.
- Existing credentials stay managed in Railway via `preserve()` in `.railway/railway.ts`.
- Post-deploy smoke (`.github/workflows/post-deploy-smoke.yml`) polls `/api/health` and `/version.json` deterministically for both `test` and `prod` (`https://teetimetally.com`).

## Manual Pre-Release Backups (Railway Hobby)
Scheduled Railway volume backups require Railway Pro. On Hobby, capture a manual logical backup before `develop -> main` releases or major upgrades:
```bash
pg_dump "<PROD_DATABASE_PUBLIC_URL>" -Fc -b -v -f "teetimetally-prod-$(date +%Y%m%d).dump"
```
> **PostgreSQL 18 release gate:** Before merging `:18` in `.railway/railway.ts` to `main`, run Railway's native in-place major-version upgrade (`16 -> 18`) on `prod` `Database` with explicit human approval — swapping image tags directly on a PG 16 volume fails to boot. On a 500 MB volume (~359 MiB free), Railway's default 512 MiB preflight guard fails; set `UPGRADE_MIN_FREE_MB=256` temporarily (or grow the volume to 1024 MB) before upgrading.

## Non-Secret Auth0 Configuration Registry
| Key | Local Dev | Railway `test` |
| :--- | :--- | :--- |
| `Auth0 Domain` | `dev-aspr8741ab5kjv7r.us.auth0.com` | `dev-aspr8741ab5kjv7r.us.auth0.com` |
| `Auth0 SPA Client ID` | `TMsRnTBwaFnRLOzRepd6MA9d3MyQcNUc` | `TMsRnTBwaFnRLOzRepd6MA9d3MyQcNUc` |
| `Auth0 API Audience` | `https://teetimetally.com/api` | `https://teetimetally.com/api` |
| `Web Public URL` | `http://localhost:5173` / `:8080` | `https://teetimetallytest.up.railway.app` |
| `API Internal URL` | `http://localhost:5200` | `http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080` |

> Never commit secrets, DB passwords, or `.env.local` / `appsettings.Local.json` files.
