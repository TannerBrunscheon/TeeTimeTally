# TeeTimeTally Deployment & User/Agent Handoff Plan

> **Purpose:** Interactive back-and-forth deployment runbook separating what **`[User]`** executes (Auth0 Dashboard, Railway UI, DNS, Production Promotion) from what **`[Agent]`** executes (code, Dockerfiles, Railway manifests, local verification, PRs).  
> **Companion Document:** [Modernization Runbook & Architecture Spec](./modernization-plan.md)

---

## 1. Hard Environment Boundaries

* **Production data is strictly off-limits to the agent.** No agent queries, dumps, or manual SQL against production Postgres.
* **All build/test iterations happen in Local Dev and Railway `test` (development).**
* **Production promotion is 100% user-controlled** — triggered only after Railway `test` passes full QA sign-off.

```mermaid
flowchart LR
    G1["Gate 1 [User]: Auth0 SPA App"] --> G2["Gate 2 [Both]: Local Dev QA"]
    G2 --> G3["Gate 3 [Both]: Railway 'test' Stand-Up"]
    G3 --> G4["Gate 4 [Both]: Railway 'test' QA Sign-Off"]
    G4 --> G5["Gate 5 [User]: Prod Promotion & Cutover"]
```

---

## 2. Shared Non-Secret Configuration Registry

> **NEVER commit secrets or DB passwords here.** Track only public/non-secret identifiers and URLs as we work through the gates so both of us stay aligned.

| Key | Local Dev | Railway `test` | Railway `production` | Filled By |
| :--- | :--- | :--- | :--- | :---: |
| `Auth0 Domain` | `dev-aspr8741ab5kjv7r.us.auth0.com` | `dev-aspr8741ab5kjv7r.us.auth0.com` | *(same tenant)* | Verified |
| `Auth0 SPA Client ID` *(new app)* | `TMsRnTBwaFnRLOzRepd6MA9d3MyQcNUc` | `TMsRnTBwaFnRLOzRepd6MA9d3MyQcNUc` | *(same or prod app)* | Verified |
| `Auth0 API Audience` | `https://teetimetally.com/api` | `https://teetimetally.com/api` | `https://teetimetally.com/api` | Verified |
| `Web Public URL` | `http://localhost:5173` / `:8080` | `https://teetimetallytest.up.railway.app` *(moved from `UI` -> `Vue`)* | `TBD` | Verified |
| `API Internal URL` | `http://localhost:5200` | `http://teetimetally.railway.internal:8080` *(private; proxied by Caddy `/api/*`)* | `http://teetimetally.railway.internal:8080` *(private)* | Verified |
| `Railway Services (test)` | — | `API`, `Vue` (`/build/Railway/web.railway.json`), `UI` (retired), `Flyway`, `Database` | *(Off-limits to agent)* | Verified |

---

## 3. Back-and-Forth Handoff Gates

### Gate 1 — Create Parallel Auth0 SPA Application *(When Phase 2 Begins)*

#### What `[User]` Needs to Do in Auth0 Dashboard
Do **not** modify or delete the existing `TeeTimeTally UI (BFF)` Regular Web Application or API RBAC settings yet—that keeps production untouched and rollback instant.

- [ ] Go to **Auth0 Dashboard -> Applications -> Create Application**:
  * Name: `TeeTimeTally Web (SPA)`
  * Type: **Single Page Web Applications**
- [ ] Under **Application URIs**, add (for now—we will add `test` and `prod` URLs in Gates 3 & 5):
  * **Allowed Callback URLs:** `http://localhost:5173, http://localhost:8080`
  * **Allowed Logout URLs:** `http://localhost:5173, http://localhost:8080`
  * **Allowed Web Origins:** `http://localhost:5173, http://localhost:8080`
- [ ] Under **Refresh Token Rotation**:
  * Toggle **Rotation** = **Enabled**
  * Set reasonable lifetimes (e.g., Absolute: 30 days, Inactivity: 7 days)
  * *(Required so iOS Safari ITP doesn't log golfers out on refresh out on the course.)*
- [ ] Under **APIs**, confirm your existing TeeTimeTally API identifier (`Audience`) — **leave RBAC settings as-is until Gate 6**.
- [ ] **Hand back to `[Agent]`:** Share the non-secret `Auth0 Domain`, new `SPA Client ID`, and `API Audience` (or drop them into your local `.env.local` + `appsettings.Development.json`).

#### What `[Agent]` Does Next
- [ ] Wire `@auth0/auth0-vue` in `TeeTimeTally.Web` and `JwtBearer` + lazy `/userinfo` sync in `TeeTimeTally.API` using those settings (never committing secrets).

---

### Gate 2 — Local End-to-End Verification *(End of Phase 3)*

#### What `[Agent]` Does
- [ ] Verify `dotnet build`, `dotnet test`, `npm run type-check`, and `npm run build` all pass cleanly.
- [ ] Verify `docker compose -f build/docker-compose.yaml up --build` starts Postgres 17, Flyway (`V1`–`V3`), `.NET 10 API` (`:5200`), and Caddy-served `Web` (`:8080`).
- [ ] Confirm hard-refreshing nested routes on `:8080` returns `200 OK` (Caddy SPA fallback working).

#### What `[User]` Needs to Do
- [ ] Sign in locally at `http://localhost:5173` (or `:8080`) with your Auth0 account.
- [ ] Sanity-check login, Admin Dashboard (`/admin`), Augusta National theme, Scorecard, and Year-End Report.
- [ ] Give the green light to push to `develop` for Railway `test`.

---

### Gate 3 — Update Existing Services in Railway `test` (Development) *(Phase 4)*

> Railway `test` is already provisioned — this gate updates the existing `api` service and repoints the frontend service to `web` (pausing legacy `ui` BFF).

#### What `[Agent]` Prepares in Repo Beforehand
- [ ] `build/Dockerfiles/API.Dockerfile` (`.NET 10 LTS`, listens on `PORT` / `8080`)
- [ ] `build/Dockerfiles/Web.Dockerfile` (multi-stage `node:22-alpine` -> `caddy:2-alpine` with `ARG VITE_*` build args and `Caddyfile` SPA fallback)
- [ ] `build/Railway/api.railway.json` and `build/Railway/web.railway.json` (with `test` environment config)
- [ ] Open final PR `feature/modernization` -> `develop` for `[User]` to merge

#### What `[User]` Needs to Do in Railway (`test` Environment) & Auth0
1. **Merge `feature/modernization` -> `develop`** so Railway `test` picks up the new manifests & Dockerfiles.
2. **Update existing `api` service in Railway `test`:**
   - [ ] Confirm config path is `/build/Railway/api.railway.json`.
   - [ ] Ensure `test` `api` has a **public HTTPS domain** (e.g., `api-test.<yourdomain>` or Railway `*.up.railway.app`) — needed because browsers now call `api` directly instead of through YARP.
   - [ ] Update runtime env vars on `test` `api`:
     * `ASPNETCORE_ENVIRONMENT=Staging`
     * `ASPNETCORE_URLS=http://+:8080` *(match Railway target port)*
     * `DBConnectionString=<existing test Postgres reference>`
     * `Auth0__Domain=https://<tenant>.us.auth0.com/`
     * `Auth0__Audience=<api-audience>`
     * `Cors__AllowedOrigins__0=https://<test-web-domain>`
     * *(Optional)* `Auth__BootstrapAdminEmail=<your-email>` *(so your `test` account is automatically System Admin without manual SQL)*
   - [ ] Let Flyway apply `V3__drop_unused_materialized_views.sql` against `test` Postgres.
3. **Update/replace frontend service (`vue` -> `web`) in Railway `test`:**
   - [ ] Repoint the existing `vue` service (or add `web` and pause `ui` + `vue`) to `/build/Railway/web.railway.json` on `develop`.
   - [ ] Ensure `web` has the `<test-web-domain>` public HTTPS domain (moved off `ui` BFF).
   - [ ] Set build-time env vars on `test` `web` (Railway passes these to Docker `ARG`s automatically):
     * `VITE_API_URL=https://<test-api-domain>` *(no trailing slash)*
     * `VITE_AUTH0_DOMAIN=<tenant>.us.auth0.com` *(no `https://`)*
     * `VITE_AUTH0_CLIENT_ID=<new-spa-client-id>`
     * `VITE_AUTH0_AUDIENCE=<api-audience>`
   - [ ] Redeploy `web` once `VITE_API_URL` is set, and confirm `api`'s `Cors__AllowedOrigins__0` matches `https://<test-web-domain>`.
4. **Update Auth0 SPA App for `test`:**
   - [ ] Add `https://<test-web-domain>` to **Allowed Callback URLs**, **Allowed Logout URLs**, and **Allowed Web Origins** on `TeeTimeTally Web (SPA)`.
- [ ] **Agent Monitoring (`test` only):** `[Agent]` monitors `test` build/runtime logs via `railway logs --environment test --service API` (and `Web`/`Flyway`) and pushes fixes via follow-up PR if anything fails.

---

### Gate 4 — Railway `test` QA Sign-Off *(Both)*

Run through this checklist on `https://<test-web-domain>` before touching production:

- [ ] **Login & First-Login Sync:** Existing `test` user logs in cleanly; a brand-new account auto-creates a golfer via `/userinfo`.
- [ ] **Hard Refresh (Desktop + iPhone Safari):** Refresh `/groups/<id>`, `/rounds/<id>/overview`, and `/admin` — **zero 404s**, stays signed in.
- [ ] **Admin Dashboard (`/admin`):** Admin views golfers, toggles `isSystemAdmin`, soft-deletes/restores; Standard User gets `403`.
- [ ] **Per-Group Scorer:** Scorer can create/score/finalize rounds & edit financials in their own group, and gets `403` in other groups.
- [ ] **Financial Validation:** `POST /api/financials/validate` displays 6–30 player simulation results cleanly.
- [ ] **Full Round Lifecycle:** Create round -> enter 18 holes -> finalize -> verify skins, CTH, and overall winner payouts.
- [ ] **Year-End Report:** Player table, team stats, and **Best Score of the Year + Partner(s)** render accurately.
- [ ] **Logs & Security:** Railway `test` `api` logs show **zero JWTs/secrets**; unauthorized CORS origin is blocked.

---

### Gate 5 — Production Promotion *(100% `[User]` Controlled)*

Execute during a quiet window (not during a live golf round) after Gate 4 passes:

- [ ] **Backup:** Trigger a managed Postgres snapshot/backup in Railway's production dashboard.
- [ ] **Auth0:** Add `https://<prod-web-domain>` to `TeeTimeTally Web (SPA)` Allowed Callback URLs, Logout URLs, and Web Origins.
- [ ] **Promote Code:** Open and merge PR from `develop` -> `main`.
- [ ] **Configure Production `api`:**
  * Expose public domain `https://api.<yourdomain>` (DNS CNAME to Railway `api`).
  * Set `Cors__AllowedOrigins__0=https://<prod-web-domain>` and verify `Auth0__Domain` / `Auth0__Audience` / `ASPNETCORE_URLS`.
  * Allow Flyway to run `V3` automatically (non-destructive: drops only unused materialized views; zero core tables or golfer/round rows touched).
- [ ] **Deploy Production `web`:**
  * Create `web` service in Railway `production` using `/build/Railway/web.railway.json` and production `VITE_*` vars.
  * Confirm `web` builds and responds on its generated Railway URL.
- [ ] **Switch Custom Domain (`ui` -> `web`):**
  * Move `<prod-web-domain>` from legacy `ui` BFF service to the new `web` service in Railway.
  * **Pause (do NOT delete)** legacy `ui` and `vue` services for 48 hours for instant rollback.
- [ ] **Smoke Test Production:** Sign in on desktop + mobile, hard-refresh a group & round view, verify `/admin` loads, and monitor `api` logs.

---

### Gate 6 — Post-Cutover Cleanup *(After 48 Hours Clean in Production — `[User]`)*

- [ ] Delete legacy `ui` and `vue` services in Railway (`test` and `production`).
- [ ] Delete legacy `TeeTimeTally UI (BFF)` Regular Web Application in Auth0.
- [ ] In Auth0 API (`Auth0:Audience`) -> **Settings**, turn **OFF** *Enable RBAC* and *Add Permissions in the Access Token*, and delete the 22 legacy custom permissions.
- [ ] Tell `[Agent]` to remove completed items from `Todos.md`.

---

## 4. Instant Rollback Procedure (< 5 Minutes — `[User]`)

Because legacy `ui`/`vue` services, the legacy Auth0 BFF app, and all production database tables remain untouched during Gate 5:

1. Move `<prod-web-domain>` in Railway back from `web` to the paused `ui` BFF service and unpause `ui` + `vue`.
2. Roll back `api` in Railway (`Deployments -> Rollback`) to the pre-cutover release.
3. Verify login and open rounds work, then reproduce and fix the issue in `test`.
