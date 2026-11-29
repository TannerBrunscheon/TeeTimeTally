# TeeTimeTally Deployment & Cutover Plan (3 Services -> 2 Services)

> **Scope:** Safely migrating Railway (`test` and `production`), Auth0, and PostgreSQL from the legacy 3-service BFF architecture (`api` + `ui` + `vue`) to the 2-service Architecture 2A (`api` + `web`) with minimal downtime and instant rollback.  
> **Companion Document:** [Modernization & Architecture Plan](./modernization-plan.md)

---

## 1. Deployment Architecture Overview

| Service | Legacy (3 App Services) | Target (2 App Services) | Public Domain? |
| :--- | :--- | :--- | :---: |
| **Web Frontend** | `ui` (.NET 8 YARP BFF) + `vue` (Node `http-server`) | **`web`** (`build/Railway/web.railway.json` -> `Web.Dockerfile`: Caddy/Nginx static SPA) | **Yes** (`https://app.yourdomain.com` or root domain) |
| **Backend API** | `api` (.NET 10 preview, internal behind YARP) | **`api`** (`build/Railway/api.railway.json` -> `API.Dockerfile`: `.NET 10 LTS` API) | **Yes** (`https://api.yourdomain.com`) |
| **Database** | Railway PostgreSQL + Flyway | Railway PostgreSQL + Flyway (`V3` drops unused MVs) | Private network only |

### Key Architectural Change to Note for Railway
1. **Browser talks to `api` directly:** Previously `api` sat behind YARP on Railway's internal network. Under 2A, `api` needs a public HTTPS domain (e.g. `https://api.<yourdomain>`) with strict `Cors:AllowedOrigins` restricted to your `web` domain.
2. **Build-time Vite variables:** Vite bakes `VITE_*` variables into the static JS bundle at `docker build` time. Railway passes service environment variables as Docker build `ARG`s automatically as long as `Web.Dockerfile` declares `ARG VITE_API_URL`, `ARG VITE_AUTH0_DOMAIN`, `ARG VITE_AUTH0_CLIENT_ID`, and `ARG VITE_AUTH0_AUDIENCE`.

---

## 2. Environment Variables Reference

### Service 1: `web` (`TeeTimeTally.Web`)
Set in Railway (`test` and `production` environments) — consumed at Docker build time:

| Variable | Example (`test`) | Example (`production`) | Notes |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | `https://api-test.yourdomain.com` | `https://api.yourdomain.com` | No trailing slash |
| `VITE_AUTH0_DOMAIN` | `your-tenant.us.auth0.com` | `your-tenant.us.auth0.com` | Hostname without `https://` |
| `VITE_AUTH0_CLIENT_ID` | `<new-spa-client-id>` | `<new-spa-client-id>` | Public SPA Client ID (no secret!) |
| `VITE_AUTH0_AUDIENCE` | `https://api.teetimetally.com` | `https://api.teetimetally.com` | Matches `Auth0__Audience` on API |

### Service 2: `api` (`TeeTimeTally.API`)
Set in Railway (`test` and `production` environments) — consumed at runtime:

| Variable | Example | Notes |
| :--- | :--- | :--- |
| `ASPNETCORE_ENVIRONMENT` | `Production` (or `Staging` on `test`) | Controls OpenAPI/Scalar & exception details |
| `ASPNETCORE_URLS` | `http://+:8080` | Match Railway service target port |
| `DBConnectionString` | `${{Postgres.DATABASE_URL}}` (or Npgsql format) | From Railway Postgres service reference |
| `Auth0__Domain` | `https://your-tenant.us.auth0.com/` | Token issuer / authority (include `https://`) |
| `Auth0__Audience` | `https://api.teetimetally.com` | Must match `VITE_AUTH0_AUDIENCE` |
| `Cors__AllowedOrigins__0` | `https://yourdomain.com` | Production SPA origin (use `test` URL in `test` env) |

---

## 3. Pre-Cutover Preparation (Zero Impact on Production)

Complete these steps **before** touching production services:

### Step 1: Verify Your Admin Record in PostgreSQL
Before removing Auth0 RBAC, confirm your account is already marked as System Admin in Postgres so you immediately have access to `/admin`:

```sql
SELECT id, full_name, email, auth0_user_id, is_system_admin, is_deleted
FROM golfers
WHERE is_system_admin = TRUE;
```

If your user is not listed (or `is_system_admin = FALSE`), promote it now:
```sql
UPDATE golfers
SET is_system_admin = TRUE
WHERE email = '<your-email>';
```

### Step 2: Create the New Auth0 SPA Application (Parallel to Existing BFF App)
Do **not** modify or delete the existing Auth0 Regular Web Application yet so production stays live and rollback remains instant.

1. In **Auth0 Dashboard -> Applications -> Create Application**:
   * Name: `TeeTimeTally Web (SPA)`
   * Type: **Single Page Web Applications**
2. Configure URLs on the new SPA app:
   * **Allowed Callback URLs:** `http://localhost:5173, https://<test-web-domain>, https://<prod-web-domain>`
   * **Allowed Logout URLs:** `http://localhost:5173, https://<test-web-domain>, https://<prod-web-domain>`
   * **Allowed Web Origins:** `http://localhost:5173, https://<test-web-domain>, https://<prod-web-domain>`
3. **Enable Refresh Token Rotation** (Application Settings -> Refresh Token Rotation: **Enabled**, Absolute Lifetime: e.g. 30 days, Inactivity Lifetime: 7 days).
   * *Why:* Mobile Safari (iOS) blocks third-party cookies (ITP), which breaks silent iframe refresh on the golf course. Rotating refresh tokens + `@auth0/auth0-vue` (`useRefreshTokens: true`, `cacheLocation: 'localstorage'`) keeps golfers signed in reliably across page refreshes and flaky cell signal.
4. **Leave Auth0 API RBAC untouched for now** so legacy production BFF continues receiving scopes until cutover is complete.

### Step 3: Take a Production Database Backup
Export a snapshot of Railway PostgreSQL before running migrations:
```bash
pg_dump "$PROD_DATABASE_URL" --format=custom --file="teetimetally_pre_cutover_$(date +%Y%m%d).dump"
```

---

## 4. Stage 1 — Validate End-to-End on Railway `test` Environment

1. **Deploy `api` on `test`:**
   * Point Railway `test` `api` service at the new branch (`develop` or release branch) using `build/Railway/api.railway.json`.
   * Add public domain on `test` (`api-test.<yourdomain>` or Railway-generated `*.up.railway.app`).
   * Set `Cors__AllowedOrigins__0` to the `test` web URL.
   * Run Flyway migration `V3__drop_unused_materialized_views.sql` against `test` DB (confirm clean startup logs with zero warnings/errors).
2. **Deploy `web` on `test`:**
   * Create the new `web` service in Railway `test` pointing at `build/Railway/web.railway.json`.
   * Set all 4 `VITE_*` variables pointing to the `test` `api` URL and the new Auth0 SPA Client ID.
   * Trigger build and confirm Caddy/Nginx starts cleanly.
3. **Run the `test` Verification Checklist:**
   * [ ] **Login & First-Login Sync:** Sign in with an existing account AND a brand-new test account; verify `GET /api/golfers/me` links/creates the row via `/userinfo`.
   * [ ] **Refresh Test (Mobile + Desktop):** Navigate to `/groups/<id>`, `/rounds/<id>/overview`, and `/admin` — press hard refresh (`F5` / pull-to-refresh on iOS Safari) and confirm **no 404** and **no unexpected logout/redirect**.
   * [ ] **Admin Dashboard:** Verify Admin can view all golfers, toggle `isSystemAdmin`, and soft-delete/restore; verify a non-admin gets `403 Forbidden` on `/api/admin/*`.
   * [ ] **Per-Group Scorer:** Verify a Scorer can start a round, enter scores, edit financials, and finalize in their own group, but gets `403 Forbidden` in a group where they are a Standard User.
   * [ ] **Financial Validation:** Edit group financials and verify `POST /api/financials/validate` returns simulation results for 6–30 players.
   * [ ] **Full Round Lifecycle:** Create round -> enter all 18 holes -> complete/finalize -> verify skins, CTH, and overall winner payouts match expectations.
   * [ ] **Year-End Report:** Load `/groups/<id>/reports/year/<year>` and verify player stats, team stats, and **Best Score of the Year + Partner(s)**.
   * [ ] **Security Check:** Inspect Railway logs for `api` and `web` to verify **zero JWTs or secrets** are logged; test CORS from an unauthorized origin to confirm rejection.

---

## 5. Stage 2 — Production Cutover

Target a low-traffic window (e.g., weekday evening, not during an active golf round):

1. **Confirm Backup & Admin Row** (Section 3, Steps 1 & 3).
2. **Merge PR into `main`** (or whichever branch Railway `production` tracks).
3. **Deploy `api` to `production`:**
   * Configure public domain `https://api.<yourdomain>` (DNS CNAME to Railway `api` service).
   * Set `Cors__AllowedOrigins__0=https://<yourdomain>`.
   * Apply Flyway `V3` migration (non-destructive: only drops unused materialized views).
   * Verify `api` health / OpenAPI response.
4. **Deploy new `web` service to `production`:**
   * Create `web` service in Railway `production` using `build/Railway/web.railway.json`.
   * Set `VITE_API_URL=https://api.<yourdomain>` and production Auth0 SPA variables.
   * Temporarily verify on Railway's generated `*.up.railway.app` URL (add temporarily to Auth0 Allowed URLs if testing before DNS flip).
5. **Flip Production Domain (`ui` -> `web`):**
   * Remove custom domain `<yourdomain>` from legacy `ui` BFF service and attach it to the new `web` service in Railway.
   * **Keep legacy `ui` and `vue` services paused/standby (do not delete yet)** for 48 hours.
6. **Production Smoke Test:**
   * Sign in on `https://<yourdomain>` (desktop + phone).
   * Hard-refresh a group detail page and an open round scorecard.
   * Verify `/admin` loads and existing group rounds & year-end reports render accurately.
   * Check Railway `api` logs for any 4xx/5xx spikes.

---

## 6. Post-Cutover Cleanup (After 48 Hours of Clean Operation)

Once production has run smoothly through at least one golf round:

1. **Railway Cleanup:**
   * Delete legacy `ui` and `vue` services from both `test` and `production` environments.
2. **Auth0 Cleanup:**
   * Delete the legacy `TeeTimeTally UI (BFF)` Regular Web Application.
   * Open the Auth0 API (`Auth0:Audience`) -> **Settings** -> turn **OFF** *Enable RBAC* and *Add Permissions in the Access Token*.
   * Delete the 22 legacy custom permissions under the API's **Permissions** tab.
   * Remove any temporary `*.up.railway.app` test URLs from the SPA app's Allowed Callback/Logout/Origin lists.
3. **Repository Cleanup:**
   * Remove legacy `Todos.md` items that are now completed.

---

## 7. Rollback Plan (< 5 Minutes)

Because legacy `ui`/`vue` Railway services, the legacy Auth0 BFF app, and core PostgreSQL tables are untouched during cutover:

1. **Re-attach `<yourdomain>`** in Railway from `web` back to the standby `ui` BFF service (and unpause `ui` + `vue` if paused).
2. **Redeploy the previous `api` release** in Railway (`Deployments -> Rollback` to the pre-cutover commit).
3. *(Optional)* Only if you ever needed the dropped materialized views back: re-run `V2__year_end_report_views.sql` (not strictly required since legacy `ReportService.cs` never queried them).
4. Verify login and open rounds work on the legacy BFF stack, then diagnose the issue in `test`.

---

## 8. Local Development Workflow (Post-Modernization)

### Option A: Full Docker Compose Stack
```bash
# Starts Postgres 17, Flyway migrations, .NET 10 API (:5200), and Caddy-served Web (:8080)
docker compose -f build/docker-compose.yaml up --build
```

### Option B: Fast Inner-Loop Dev (Recommended)
```bash
# Terminal 1: Start Postgres + Flyway only
docker compose -f build/docker-compose.yaml up db flyway

# Terminal 2: Run .NET 10 API with hot reload
dotnet watch --project TeeTimeTally.API

# Terminal 3: Run Vite dev server (:5173)
cd TeeTimeTally.Web && npm run dev
```
