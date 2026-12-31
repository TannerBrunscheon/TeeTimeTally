# Runtime Topology — TeeTimeTally

## 2-Service Architecture + PostgreSQL 18

```mermaid
flowchart LR
    Browser["Browser / Mobile Safari"] -->|HTTPS| UI["UI Service (Caddy 2 + Vue 3 SPA)"]
    UI -->|"/api/* (private network)"| API["API Service (.NET 10 LTS, FastEndpoints)"]
    UI -->|"Static /assets/*, /version.json & try_files /index.html"| SPA["Vue 3 Dist (/srv)"]
    UI -->|"/healthz (200 ok)"| Probe["Platform Healthcheck"]
    API -->|Npgsql + Dapper| DB["PostgreSQL 18 (Local & Railway)"]
    Flyway["Flyway Service (DOCKERFILE, migrations only)"] -->|Migrate| DB
```

- **UI (`TeeTimeTally.Web` + `build/Dockerfiles/Web.Dockerfile` + `build/Dockerfiles/Caddyfile`):**
  - Built with `node:26-alpine` (emitting `/version.json` from `RAILWAY_GIT_COMMIT_SHA`) and served via `caddy:2-alpine`.
  - Exposes `/healthz` (`200 ok`) for zero-downtime Railway cutovers, `no-store` on `/version.json`, `no-cache` on SPA/fallback HTML, and immutable caching on `/assets/*`.
  - Enforces CSP and security headers, and reverse-proxies `/api/*` to `{$API_INTERNAL_URL}` (private Railway domain `http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080`, zero public API egress).
- **API (`TeeTimeTally.API` + `build/Dockerfiles/API.Dockerfile`):**
  - Stateless `.NET 10 LTS` FastEndpoints service with `numReplicas = 1` in Railway.
  - Exposes anonymous `/health` (exempt from rate limiting; used by Railway and local Compose healthcheck so `web` waits for `api: service_healthy`), rate-limited `/api/health`, and `/api/*` business endpoints.
  - Configures `ForwardedHeadersOptions` (`XForwardedFor`, `XForwardedProto`, cleared `KnownIPNetworks`/`KnownProxies`), per-IP rate limiting, and JSON console logging outside Development.
- **Database (`TeeTimeTally.Database`):**
  - Local Docker Compose runs `postgres:18` (`/var/lib/postgresql` mount) + Flyway with `migrations/` and repeatable `seeds/R__local_seed.sql`. *(Existing local PG 17 volumes require one-time `docker compose down -v`.)*
  - Railway `test` and `prod` target `ghcr.io/railwayapp-templates/postgres-ssl:18` (500 MB volume) + Flyway (`DOCKERFILE` builder, `restartPolicyType: NEVER`) with `migrations/` only (`V1`–`V5`).
- **Infrastructure as Code (`.railway/railway.ts`):**
  - Defines both `test` (branch `develop`, `sleepApplication: true`) and `prod` (branch `main`, always awake, custom domain `teetimetally.com`), both gated by `checkSuites: true`.
