# TeeTimeTally Deployment & Promotion Plan (3 Services -> 2 Services)

> **Scope:** Standing up and validating the 2-service Architecture 2A (`api` + `web`) in **Local Dev** and **Railway `test` (Development)** first, followed by a clean, user-controlled promotion to **Production**.  
> **Companion Document:** [Modernization & Architecture Plan](./modernization-plan.md)

---

## 1. Environment Boundaries & Safety Rules

> **Hard Rule: Production data is strictly off-limits during development and testing.**
> * Zero direct queries, manual SQL mutations, or agent access against the production database.
> * All development, Flyway migration testing, Auth0 SPA validation, and end-to-end QA happen exclusively in **Local Dev** (seeded Postgres) and the **Railway `test` (development) environment**.
> * **Production promotion is strictly user-controlled:** once `test` is verified and signed off, changes promote cleanly via Git (`develop` -> `main`) and Railway's managed deployment pipeline.

```mermaid
flowchart LR
    DEV["1. Local Dev (Docker Compose + Seed Data)"] -->|"Push to feature / develop"| TEST["2. Railway 'test' (Full 2-Service Stand-Up + QA)"]
    TEST -->|"User sign-off & PR merge to main"| PROD["3. Production (User-Controlled Promotion)"]
```

### Target Service Layout

| Service | Legacy (3 App Services) | Target (2 App Services) | Public Domain? |
| :--- | :--- | :--- | :---: |
| **Web Frontend** | `ui` (.NET 8 YARP BFF) + `vue` (Node `http-server`) | **`web`** (`build/Railway/web.railway.json` -> `Web.Dockerfile`: Caddy/Nginx static SPA) | **Yes** |
| **Backend API** | `api` (.NET 10 preview, internal behind YARP) | **`api`** (`build/Railway/api.railway.json` -> `API.Dockerfile`: `.NET 10 LTS` API) | **Yes** (protected by JWT + strict CORS) |
| **Database** | Railway PostgreSQL + Flyway | Railway PostgreSQL + Flyway (`V3` drops unused MVs) | Private network only |

### Key Railway Configuration Notes
1. **Browser calls `api` directly:** Under 2A, `api` is exposed over HTTPS (e.g., `https://api-test.<yourdomain>` in `test`, `https://api.<yourdomain>` in `production`) with `Cors:AllowedOrigins` locked to the corresponding `web` origin.
2. **Build-time Vite variables:** Vite bakes `VITE_*` variables into static assets during `docker build`. `Web.Dockerfile` declares `ARG VITE_API_URL`, `ARG VITE_AUTH0_DOMAIN`, `ARG VITE_AUTH0_CLIENT_ID`, and `ARG VITE_AUTH0_AUDIENCE`, which Railway populates automatically from the service's environment variables at build time.
3. **Zero manual DB edits for Admin bootstrap:** Existing production `golfers.is_system_admin` flags remain untouched. Optionally, `api` can support an `Auth__BootstrapAdminEmail` env var (only promoting a matching verified user on login if needed in fresh dev/test databases) so no manual SQL is ever required in any environment.

---

## 2. Environment Variables Reference

### Service 1: `web` (`TeeTimeTally.Web` — Build-Time `ARG`s)

| Variable | Local Dev (`.env.local`) | Railway `test` | Railway `production` |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:5200` | `https://api-test.<yourdomain>` | `https://api.<yourdomain>` |
| `VITE_AUTH0_DOMAIN` | `<tenant>.us.auth0.com` | `<tenant>.us.auth0.com` | `<tenant>.us.auth0.com` |
| `VITE_AUTH0_CLIENT_ID` | `<spa-client-id>` | `<spa-client-id>` | `<spa-client-id>` |
| `VITE_AUTH0_AUDIENCE` | `https://api.teetimetally.com` | `https://api.teetimetally.com` | `https://api.teetimetally.com` |

### Service 2: `api` (`TeeTimeTally.API` — Runtime)

| Variable | Railway `test` | Railway `production` | Notes |
| :--- | :--- | :--- | :--- |
| `ASPNETCORE_ENVIRONMENT` | `Staging` | `Production` | Controls OpenAPI/Scalar & error detail verbosity |
| `ASPNETCORE_URLS` | `http://+:8080` | `http://+:8080` | Match Railway service target port |
| `DBConnectionString` | `${{Postgres.DATABASE_URL}}` | `${{Postgres.DATABASE_URL}}` | Isolated per Railway environment |
| `Auth0__Domain` | `https://<tenant>.us.auth0.com/` | `https://<tenant>.us.auth0.com/` | Token issuer / authority |
| `Auth0__Audience` | `https://api.teetimetally.com` | `https://api.teetimetally.com` | Matches `VITE_AUTH0_AUDIENCE` |
| `Cors__AllowedOrigins__0` | `https://<test-web-domain>` | `https://<prod-web-domain>` | Strict SPA origin allowlist |

---

## 3. Stage 1 — Local Development & Automated Testing

Validate everything locally against a fresh, disposable Postgres container before deploying anywhere:

```bash
# Option A: Full containerized stack (Postgres 17, Flyway + seed, .NET 10 API, Caddy Web)
docker compose -f build/docker-compose.yaml up --build

# Option B: Fast inner-loop development
docker compose -f build/docker-compose.yaml up db flyway
dotnet watch --project TeeTimeTally.API
cd TeeTimeTally.Web && npm run dev
```

**Local Exit Criteria:**
* `dotnet build` and `dotnet test` (`TeeTimeTally.Tests`) pass with zero warnings/errors.
* `npm run build` and `npm run type-check` pass cleanly in `TeeTimeTally.Web`.
* Full Docker Compose stack starts cleanly, Flyway applies `V1`–`V3` without error, and hard-refreshing nested routes on `:8080` returns `200 OK` (no 404).

---

## 4. Stage 2 — Railway `test` (Development) Stand-Up & Verification

All cloud integration testing runs exclusively in Railway's isolated **`test`** environment (with its own `test` Postgres database — production is completely untouched).

### 4.1 Create Parallel Auth0 SPA Application (Non-Breaking)
Create a **new** Auth0 **Single Page Application** (`TeeTimeTally Web (SPA)`) alongside the existing Regular Web Application (`TeeTimeTally UI BFF`) so existing production auth is completely unaffected:

1. **Auth0 Dashboard -> Applications -> Create Application** -> Type: **Single Page Web Applications**.
2. Set **Allowed Callback URLs**, **Allowed Logout URLs**, and **Allowed Web Origins**:
   * `http://localhost:5173`
   * `https://<test-web-domain>`
   * *(Add `https://<prod-web-domain>` when ready for Stage 3)*
3. **Enable Refresh Token Rotation** (Application Settings -> Refresh Token Rotation: **Enabled**).
   * *Why:* Mobile Safari (iOS ITP) blocks third-party cookies on the golf course; rotating refresh tokens + `@auth0/auth0-vue` (`useRefreshTokens: true`, `cacheLocation: 'localstorage'`) keeps golfers reliably signed in across refreshes and flaky cell signal.
4. **Do NOT change existing Auth0 API RBAC settings yet** — legacy production BFF continues working normally until Stage 3 is complete.

### 4.2 Stand Up `api` and `web` in Railway `test`
1. **Update `api` service in `test`:**
   * Track `develop` using `build/Railway/api.railway.json`.
   * Expose public HTTPS endpoint (`api-test.<yourdomain>` or Railway `*.up.railway.app`).
   * Configure runtime env vars (`DBConnectionString` pointing to `test` Postgres, `Auth0__Domain`, `Auth0__Audience`, `Cors__AllowedOrigins__0`).
   * Run Flyway migrations against `test` Postgres (`V3__drop_unused_materialized_views.sql`).
2. **Create `web` service in `test`:**
   * Track `develop` using `build/Railway/web.railway.json` (`Web.Dockerfile`).
   * Set the 4 `VITE_*` variables pointing to the `test` `api` URL and the new Auth0 SPA Client ID.
   * Confirm Caddy/Nginx serves the compiled SPA cleanly.

### 4.3 Full QA Checklist in `test` (Must Pass Before Prod Promotion)
- [ ] **Login & First-Login Sync:** Sign in with an existing `test` user and a brand-new account; verify `GET /api/golfers/me` links/creates the golfer via Auth0 `/userinfo`.
- [ ] **Hard Refresh (Desktop + iOS Safari):** Refresh `/groups/<id>`, `/rounds/<id>/overview`, and `/admin` — confirm **zero 404s** and **no unexpected logouts/redirects**.
- [ ] **Admin Dashboard (`/admin`):** Admin can view golfers, toggle `isSystemAdmin`, and soft-delete/restore; Standard User receives `403 Forbidden` on `/api/admin/*`.
- [ ] **Per-Group Scorer:** Scorer can start rounds, enter scores, edit financials, and finalize in their assigned group, and receives `403 Forbidden` in groups where they are a Standard User.
- [ ] **Financial Validation:** Edit group financials and verify `POST /api/financials/validate` returns 6–30 player simulations accurately.
- [ ] **Full Round Lifecycle:** Create round -> enter 18-hole scores -> finalize -> confirm skins, CTH, and overall winner payouts.
- [ ] **Year-End Report:** Verify player stats, team stats, and **Best Score of the Year + Partner(s)**.
- [ ] **Augusta National UI:** Verify responsive mobile scorecard and theme across light/mobile viewports.
- [ ] **Security & Logs:** Confirm zero JWTs or secrets appear in `test` logs and unauthorized origins are rejected by CORS.

---

## 5. Stage 3 — User-Controlled Promotion to Production

Only after `test` passes every check above, **you** promote the verified release to production during a quiet window (not during an active golf round):

1. **Take a Managed Snapshot in Railway Dashboard:** Trigger a backup/snapshot of production Postgres in Railway's UI before promoting.
2. **Add Production URL to Auth0 SPA App:** Add `https://<prod-web-domain>` to the new Auth0 SPA application's Allowed Callback, Logout, and Web Origin lists.
3. **Merge PR (`develop` -> `main`):** Triggers production build for the verified code.
4. **Configure & Deploy Production `api`:**
   * Expose public domain `https://api.<yourdomain>` on Railway `production` `api` service.
   * Set `Cors__AllowedOrigins__0=https://<prod-web-domain>`.
   * Let the standard Flyway deployment apply `V3` automatically (non-destructive: drops only the unused materialized views; zero core tables or rows modified).
5. **Deploy Production `web` Service:**
   * Create `web` service in Railway `production` using `build/Railway/web.railway.json` and production `VITE_*` variables.
   * Verify it boots cleanly on Railway's generated URL.
6. **Switch Production Domain (`ui` -> `web`):**
   * Move `<prod-web-domain>` in Railway from legacy `ui` BFF to the new `web` service.
   * Keep legacy `ui` and `vue` services **paused/standby** (not deleted) for 48 hours as an instant fallback.
7. **Production Smoke Test:**
   * Log in on `https://<prod-web-domain>` (desktop + phone), hard-refresh a group & round view, confirm `/admin` loads, and watch `api` logs for any errors.

---

## 6. Post-Cutover Cleanup (After 48 Hours of Clean Operation)

Once production has run smoothly through a real golf round:

1. **Railway Cleanup:** Remove legacy `ui` and `vue` services from `test` and `production`.
2. **Auth0 Cleanup:**
   * Delete the legacy `TeeTimeTally UI (BFF)` Regular Web Application.
   * In the Auth0 API (`Auth0:Audience`) -> **Settings**, turn **OFF** *Enable RBAC* and *Add Permissions in the Access Token*, and remove the 22 legacy custom permissions.
3. **Repo Cleanup:** Remove completed items from `Todos.md`.

---

## 7. Rollback Plan (< 5 Minutes)

Because legacy `ui`/`vue` services, the legacy Auth0 BFF app, and all core production tables remain untouched during promotion:

1. Re-attach `<prod-web-domain>` in Railway from `web` back to the standby `ui` BFF service (and unpause `ui` + `vue`).
2. Roll back `api` in Railway (`Deployments -> Rollback`) to the previous commit.
3. Confirm login and open rounds work on the legacy stack, then reproduce and fix any issue in `test`.
