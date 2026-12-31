# Runtime Topology — TeeTimeTally

## 2-Service Architecture + PostgreSQL

```mermaid
flowchart LR
    Browser["Browser / Mobile Safari"] -->|HTTPS| UI["UI Service (Caddy 2 + Vue 3 SPA)"]
    UI -->|"/api/* (private network)"| API["API Service (.NET 10 LTS, FastEndpoints)"]
    UI -->|"Static /assets/* & try_files /index.html"| SPA["Vue 3 Dist (/srv)"]
    API -->|Npgsql + Dapper| DB["PostgreSQL 16 (Railway) / 17 (local)"]
    Flyway["Flyway Service (migrations only)"] -->|Migrate| DB
```

- **UI (`TeeTimeTally.Web` + `build/Dockerfiles/Web.Dockerfile` + `build/Dockerfiles/Caddyfile`):**
  - Serves built Vue SPA from `/srv` with immutable caching on `/assets/*` and SPA fallback (`try_files {path} /index.html`).
  - Reverse-proxies `/api/*` to `{$API_INTERNAL_URL}` (private Railway domain `http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080`, zero public API egress).
- **API (`TeeTimeTally.API` + `build/Dockerfiles/API.Dockerfile`):**
  - Stateless `.NET 10 LTS` FastEndpoints service with `numReplicas = 1` in Railway.
  - Exposes anonymous `GET /health` for liveness checks and `/api/*` business endpoints.
  - Configures `ForwardedHeadersOptions` (`XForwardedFor`, `XForwardedProto`, cleared `KnownIPNetworks`/`KnownProxies`).
- **Database (`TeeTimeTally.Database`):**
  - Local Docker Compose runs Postgres 17 + Flyway with `migrations/` and repeatable `seeds/R__local_seed.sql`.
  - Railway `test` and `prod` run Postgres 16 (500 MB volume) + Flyway with `migrations/` only (`V1`–`V5`).
- **Infrastructure as Code (`.railway/railway.ts`):**
  - Defines both `test` (branch `develop`, `sleepApplication: true`) and `prod` (branch `main`, always awake, custom domain `teetimetally.com`).
