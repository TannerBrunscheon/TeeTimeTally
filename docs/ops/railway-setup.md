# Railway Setup & Environment Registry

## Hard Environment Boundaries
- **Production (`prod`) is strictly off-limits to agents.** No agent queries, dumps, or mutations against Railway `prod` or production Postgres without explicit user confirmation (guarded by `.agents/hooks.json` + `.agents/scripts/pre-tool-guard.py`).
- **All agent development and verification runs in Local Docker Compose or Railway `test`.**

## Services (`.railway/railway.ts`)
| Service | Source / Builder | Notes |
| :--- | :--- | :--- |
| `UI` | `DOCKERFILE` (`/build/Dockerfiles/Web.Dockerfile`) | Caddy 2 + Vue 3 SPA; proxies `/api/*` via `API_INTERNAL_URL=http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080`; custom domain `teetimetally.com` in `prod` |
| `API` | `DOCKERFILE` (`/build/Dockerfiles/API.Dockerfile`) | `.NET 10 LTS`, `healthcheck: /health`, `numReplicas = 1`, private endpoint `teetimetally` |
| `Flyway` | `NIXPACKS`, `start: flyway migrate` | Watches `/TeeTimeTally.Database/*`; runs `migrations/` only (never `seeds/`) |
| `Database` | `ghcr.io/railwayapp-templates/postgres-ssl:16` | 500 MB volume (`slave-volume`), private endpoint `postgres` |

- `test` tracks `develop` with `sleepApplication: true`.
- `prod` tracks `main`, always awake (`sleepApplication` omitted for `API`, `UI`, `Database`).
- Existing credentials stay managed in Railway via `preserve()` in `.railway/railway.ts`.

## Non-Secret Auth0 Configuration Registry
| Key | Local Dev | Railway `test` |
| :--- | :--- | :--- |
| `Auth0 Domain` | `dev-aspr8741ab5kjv7r.us.auth0.com` | `dev-aspr8741ab5kjv7r.us.auth0.com` |
| `Auth0 SPA Client ID` | `TMsRnTBwaFnRLOzRepd6MA9d3MyQcNUc` | `TMsRnTBwaFnRLOzRepd6MA9d3MyQcNUc` |
| `Auth0 API Audience` | `https://teetimetally.com/api` | `https://teetimetally.com/api` |
| `Web Public URL` | `http://localhost:5173` / `:8080` | `https://teetimetallytest.up.railway.app` |
| `API Internal URL` | `http://localhost:5200` | `http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080` |

> Never commit secrets, DB passwords, or `.env.local` / `appsettings.Local.json` files.
