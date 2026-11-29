# TeeTimeTally Modernization & Architecture Plan

> **Status:** Architecture finalized (2-service SPA + API) · **Target Branch:** `develop`  
> **Companion Document:** [Deployment & Cutover Plan](./deployment-plan.md)

## Executive Summary

An audit of TeeTimeTally shows that the core golf domain (groups, financial formulas, round scoring, skins/CTH payouts, and year-end reporting) is well-modeled in PostgreSQL and FastEndpoints, **but the surrounding architecture carries unnecessary complexity**:

1. **Over-engineered Auth & 3-Container Topology:** A separate `.NET 8` YARP BFF (`TeeTimeTally.UI`), a separate Node static container (`vue-client`), a `.NET 10 preview` API (`TeeTimeTally.API`), and **22 fine-grained Auth0 RBAC scopes** duplicated alongside database-level roles (`golfers.is_system_admin` and `group_members.is_scorer`).
2. **Over-layered Vue Frontend (~5,900 LOC):** 5 Pinia stores, 6 API wrappers, 5 composables, custom C#-style `Result<T>` / `AppError` primitives, dynamic imports inside stores, leftover Vue starter files, and a 493-line unused duplicate component (`FinancialConfigCard.vue`).
3. **Version Drift, Security Leaks & Bugs:** Mixed `.NET 8` (EOL Nov 2026) and `.NET 10 preview` targets, beta/preview NuGet packages, **raw JWT access tokens logged at `Information` level**, broken page refreshes (404 + auth race condition), unused materialized views, and zero automated tests.

---

## 1. Locked-In Architectural Decisions

| Area | Decision | Rationale |
| :--- | :--- | :--- |
| **Authentication (AuthN)** | **Auth0 (Login/Signup only)** via `@auth0/auth0-vue` (OAuth2 Authorization Code + PKCE) | Removes custom YARP OIDC cookie glue, `ClientSecret`, and all 22 Auth0 RBAC scopes/permissions. |
| **Authorization (AuthZ)** | **PostgreSQL + In-App Admin Dashboard** (`Admin`, `Per-Group Scorer`, `Standard User`) | Matches existing schema (`golfers.is_system_admin`, `group_members.is_scorer`), supports per-group scorers natively, and takes effect immediately without waiting for token refresh. |
| **Frontend** | **Radically Simplified Vue 3 + TypeScript + Vite** (`TeeTimeTally.Web`) | Preserves working interactive UIs (18-hole Scorecard, Team Builder, Financial Editor, Reports), strips ~50% boilerplate/dead code, and keeps on-course mobile responsiveness. |
| **Deployment Topology** | **2 App Services (+ Postgres):** `TeeTimeTally.Web` (Caddy/Nginx static SPA) + `TeeTimeTally.API` (`.NET 10 LTS`) | Deletes the entire `TeeTimeTally.UI` YARP BFF project and the production Node `http-server` runtime while maintaining a clean frontend/backend separation. |

---

## 2. Architecture: Before vs. After

```mermaid
flowchart LR
    subgraph Current["Current: 3 App Services + 22 RBAC Scopes"]
        B1["Browser"] --> UI1["TeeTimeTally.UI (.NET 8 YARP BFF + Auth0 OIDC)"]
        UI1 -->|"/{catch-all}"| V1["vue-client (Node http-server, no SPA fallback)"]
        UI1 -->|"/api/* + Bearer JWT"| API1["TeeTimeTally.API (.NET 10 preview + 22 Scope Policies)"]
        API1 --> DB1[("PostgreSQL 15 + Unused MVs")]
    end

    subgraph Target["Target (Architecture 2A): 2 App Services + 3-Role DB AuthZ"]
        B2["Browser (Mobile / Desktop)"]
        A0["Auth0 (Universal Login + PKCE + /userinfo)"]
        WEB["TeeTimeTally.Web (Caddy/Nginx static Vue 3 SPA)"]
        API2["TeeTimeTally.API (.NET 10 LTS + FastEndpoints)"]
        DB2[("PostgreSQL 17 + Flyway")]

        B2 -->|"HTTPS + SPA fallback"| WEB
        B2 <-->|"OIDC PKCE + Rotating Refresh Tokens"| A0
        B2 -->|"HTTPS /api/* + Bearer JWT"| API2
        API2 -.->|"First login only: GET /userinfo"| A0
        API2 -->|"Dapper + Npgsql"| DB2
    end
```

---

## 3. Trade-Off Analysis

### 3.1 Authentication & Authorization Options

| Option | Pros | Cons | Decision |
| :--- | :--- | :--- | :--- |
| **A. Auth0 = AuthN only; Postgres + Admin Dashboard = AuthZ** | Zero Auth0 RBAC config; per-group Scorer works natively; role changes take effect immediately; deletes ~400 lines of custom scope handlers. | Requires a small `/admin` UI + 3 admin API endpoints. | **Selected** |
| **B. Auth0 Dashboard 3 Global Roles (`Admin`, `Scorer`, `User`)** | Managed in Auth0 UI without custom admin page. | Global-only (cannot model per-group Scorer without still checking Postgres); requires Auth0 Post-Login Action; role changes are stale until token refresh. | Rejected |
| **C. Keep 22 Auth0 RBAC Scopes** | Granular per-action permissions. | Massive configuration overhead for a golf group app; duplicated DB checks anyway; caused multiple frontend permission copy-paste bugs. | Rejected |

### 3.2 Frontend Options

| Option | Pros | Cons | Decision |
| :--- | :--- | :--- | :--- |
| **1. Simplified Vue 3 SPA (`TeeTimeTally.Web`)** | Reuses working Scorecard, Team Builder, Financial Editor, and Year-End Report; snappy mobile UX on the course; ~50% less code after cleanup. | Keeps Node/Vite build step (build-time only; production serves static files via Caddy/Nginx). | **Selected** |
| **2. ASP.NET Core Razor Pages + HTMX + Alpine.js** | 100% C#; zero Node/Vite toolchain. | Requires rewriting all ~15 views including the 18-hole Scorecard and dynamic Team Builder. | Deferred |
| **3. Blazor Web App (.NET 10)** | C# end-to-end. | Interactive Server SignalR circuits drop on spotty golf-course cell service; WASM adds heavy mobile download. | Rejected |

### 3.3 Service Topology Options

| Option | Services | Trade-Offs | Decision |
| :--- | :---: | :--- | :--- |
| **2A. Static Vue SPA (Caddy/Nginx) + `.NET 10 API`** | **2** | Deletes YARP BFF (`TeeTimeTally.UI`) & Node runtime; clean frontend/API split; uses standard `@auth0/auth0-vue` PKCE. Requires env-driven CORS on API. | **Selected** |
| **2B. `.NET 10 BFF (serving Vue wwwroot)` + `.NET 10 API`** | **2** | HttpOnly cookies and zero CORS, but keeps YARP proxy, two `.NET` apps, and BFF token forwarding complexity. | Rejected |
| **1. Single Unified `.NET 10` Host** | **1** | Fewest moving parts, but couples frontend and backend deployment lifecycles. | Rejected (prefer 2-service split) |
| **Current (BFF + Node + API)** | **3** | Highest operational overhead and root cause of refresh 404s. | Retiring |

---

## 4. Target AuthN / AuthZ Design

### 4.1 Auth0 Configuration (Minimal SPA Setup)
* **Auth0 Application:** Single Page Application (`TeeTimeTally Web`) with **Refresh Token Rotation** enabled (important for iOS/Safari ITP on the golf course where third-party cookies are blocked).
* **Auth0 API:** Retain existing `Auth0:Audience` identifier so Auth0 issues verifiable JWT access tokens, with **RBAC disabled** and all 22 custom permissions removed after cutover.
* **Scopes Requested:** Standard `openid profile email offline_access` only.

### 4.2 Lazy First-Login Profile Sync (`/userinfo`)
Instead of the old BFF `OnTokenValidated` -> `POST /api/golfers/me/ensure-profile` side-channel:
1. On login/boot, Vue calls `GET /api/golfers/me` with `Authorization: Bearer <access_token>`.
2. `ICurrentGolferService` looks up `golfers` by `auth0_user_id = @Sub`:
   * **Existing user:** Returns golfer profile + `isSystemAdmin` + `scorerGroupIds[]` directly from Postgres.
   * **First-time login (no linked row):** API calls Auth0 `GET https://{Auth0:Domain}/userinfo` once using the caller's Bearer token to retrieve verified `email` & `name`, links to an existing unlinked golfer by email or inserts a new row, and returns the profile.
3. No Auth0 Post-Login Actions needed, and client-supplied emails are never blindly trusted.

### 4.3 Simplified 3-Role Model

| Capability | Standard User | Per-Group Scorer | System Admin |
| :--- | :---: | :---: | :---: |
| View/edit own profile | ✅ | ✅ | ✅ |
| View courses & search golfers | ✅ | ✅ | ✅ |
| View own groups, rounds, scorecards, payouts, year-end reports | ✅ | ✅ | ✅ |
| Manage group members, toggle group scorers, edit group settings & financials | ❌ | ✅ *(own group)* | ✅ *(all groups)* |
| Start round, submit scores, finalize round | ❌ | ✅ *(own group)* | ✅ *(all groups)* |
| Create/delete courses & groups | *(TBD: Admin or any user)* | *(TBD)* | ✅ |
| Admin Dashboard (`/admin`): view all golfers, toggle System Admin, soft-delete/restore | ❌ | ❌ | ✅ |

A single injected `IGroupAuthorizationService` (`RequireAdminAsync()`, `RequireGroupScorerAsync(groupId)`, `RequireGroupMemberAsync(groupId)`) replaces the repeated ~25-line SQL auth checks duplicated across endpoints.

---

## 5. Audit Findings: Security, Bugs & Tech Debt to Fix

### Critical Security & Reliability Fixes
1. **Raw JWT Logged in Production:** `TeeTimeTally.UI/Program.cs:39` logs full access tokens at `Information` level (`logger.LogInformation("BFF: Access Token: {Token}", accessToken)`). Eliminated when `TeeTimeTally.UI` is removed.
2. **Page Refresh 404 + Auth Race Condition (`Todos.md` #3):**
   * `build/Dockerfiles/Vue.Dockerfile:31` runs `http-server dist` without SPA history fallback (`try_files`).
   * `TeeTimeTally.UI/Client/src/plugins/authentication.ts` uses `async install()`, which Vue does not await, racing `router.beforeResolve`.
   * `TeeTimeTally.UI/Client/src/router/index.ts:126` redirects unauthenticated users to non-existent route `'authentication-login'`.
3. **Committed DB Password:** `TeeTimeTally.API/appsettings.json:11` contains a hardcoded Postgres connection string — move to `appsettings.Development.json` / User Secrets.
4. **Hardcoded `localhost` CORS & Duplicate `UseCors`:** `TeeTimeTally.API/Program.cs:128,146,158` hardcodes localhost origins and registers `UseCors` twice — replace with config-driven `Cors:AllowedOrigins`.
5. **Disabled SSL Verification Client:** `NoSslVerificationClient` in `TeeTimeTally.UI/Program.cs:141-145` disables TLS validation — removed with `TeeTimeTally.UI`.

### Functional & Data Bugs
6. **`CreateGroupEndpoint` Always Returns Null Financial Config:** `TeeTimeTally.API/Endpoints/Groups/CreateGroupEndpoint.cs:157-191` selects `GfcId`, `GfcGroupId`, etc. in SQL, then reads `resultRow.activeconfig_id` in C#. Also should auto-add the group creator to `group_members` with `is_scorer = TRUE`.
7. **`ReportService.cs` `string_agg` Bug & Unused Materialized Views:**
   * `TeeTimeTally.API/Services/ReportService.cs:389` calls `string_agg(rp.golfer_id::text, ',' ORDER BY rp.golfer_id)` **without `DISTINCT`** over an 18-hole join, repeating each golfer UUID 18 times in the composition key.
   * `V2__year_end_report_views.sql` and `MaterializedViewRefresher.cs` refresh two materialized views that `ReportService.cs` never queries. Remove the unused refresher and drop the views via Flyway `V3`.
   * Refactor `ReportService.cs` from 12+ sequential `dynamic` + `::text` queries into clean, strongly-typed Dapper queries.
8. **Frontend Router & Nav Copy-Paste Bugs:**
   * `/courses` is defined twice in `router/index.ts` (lines 14–25 and 90–113).
   * `courses-index` checks `Permissions.ManageRoundCth`; `course-index` has typo `requiredPermission`; `App.vue:53` checks `Permissions.ReadCourses` for the Groups link.
9. **Zero Automated Tests:** Add `TeeTimeTally.Tests` (xUnit) to cover financial validation, skins/CTH payout math, authorization rules, and reporting queries.

---

## 6. Dependency & Platform Updates

| Component | Current | Target |
| :--- | :--- | :--- |
| **.NET Runtime / SDK** | Mixed `net8.0` (`UI`, `Shared`) & `net10.0` (`API`) | Unified **`net10.0` LTS** + `Directory.Packages.props` |
| **Auth / API NuGets** | `JwtBearer 10.0.0-preview.3`, `FastEndpoints.Security 6.2.0-beta.3`, unused `Auth0.ManagementApi 7.37.0` | Stable `.NET 10` releases (`JwtBearer 10.x`, stable `FastEndpoints`, `Npgsql 10.x`, `Dapper`); remove `Auth0.ManagementApi` |
| **OpenAPI / Swagger** | Mismatched `Swashbuckle 6.4.0` / `8.1.2` | Built-in `Microsoft.AspNetCore.OpenApi` + `Scalar.AspNetCore` |
| **PostgreSQL (Local Docker)** | `postgres:15` | `postgres:17` (match Railway major version) |
| **Web Runtime / Frontend** | Unpinned `node:slim` running `http-server`, `axios 1.9.0`, CDN Bootstrap 5.3.3 | Multi-stage `node:22-alpine` -> `caddy:2-alpine` (or `nginx:alpine`); add `@auth0/auth0-vue`, drop `axios` (use native `fetch`), bundle Bootstrap CSS locally, upgrade Vite/Vue/TS |

---

## 7. Frontend Simplification & `Todos.md` Features

### Target Repository Layout
```text
TeeTimeTally/
├── Directory.Packages.props
├── TeeTimeTally.sln
├── docs/
│   ├── modernization-plan.md
│   └── deployment-plan.md
├── TeeTimeTally.API/          # Service 2: .NET 10 LTS API
├── TeeTimeTally.Database/     # Flyway SQL migrations & seeds
├── TeeTimeTally.Tests/        # xUnit automated tests
├── TeeTimeTally.Web/          # Service 1: Simplified Vue 3 SPA (moved from TeeTimeTally.UI/Client)
└── build/
    ├── docker-compose.yaml
    ├── Dockerfiles/
    │   ├── API.Dockerfile
    │   ├── Web.Dockerfile     # Multi-stage Node -> Caddy/Nginx (SPA fallback)
    │   └── Flyway.Dockerfile
    └── Railway/
        ├── api.railway.json
        └── web.railway.json
```

### Code Cleanup Checklist (`TeeTimeTally.Web`)
* Delete unused `FinancialConfigCard.vue` (493 lines), Vue starter components (`HelloWorld.vue`, `TheWelcome.vue`, `WelcomeItem.vue`, `AboutView.vue`, `Icon*.vue`), Vue starter CSS (`base.css`/`main.css`), `primitives/` (`Result<T>`, `AppError`), `models/auth/permissions.ts`, `models/auth/role.ts`, `plugins/authentication.ts`, and `axios`.
* Replace 5 heavy server-state Pinia stores with:
  * `src/lib/api.ts`: ~40-line `apiFetch<T>()` wrapper injecting Auth0 Bearer token and parsing `ProblemDetails`.
  * `src/stores/currentUser.ts`: single lightweight store holding `{ profile, isAdmin, scorerGroupIds, isScorerFor(groupId) }`.
  * Thin `src/api/*.ts` endpoint modules called directly from views via standard `async/await` + `try/catch`.
* Move financial simulation preview to `POST /api/financials/validate` on the API so `FinancialEditorCard.vue` no longer runs `new Function(...)`.

### Augusta National UI Refresh (`Todos.md` #2)
* Replace default Bootstrap styling with a cohesive Augusta National / Masters theme via CSS custom properties:
  * **Augusta Green:** `#006747` (navbar, primary actions, card headers)
  * **Deep Pine:** `#004B34` (hover/active states, table headers)
  * **Masters Gold:** `#F2C75C` (trophy badges, active accents, leaderboard highlights)
  * **Clubhouse Cream:** `#F7F6F0` (page background) with crisp `#FFFFFF` cards and `#E2E6DF` borders
  * **Typography:** Classic serif display headings (*Playfair Display* / *Merriweather*) paired with clean sans-serif body and `tabular-nums` on scorecards/payouts.

### Year-End Report Enhancement (`Todos.md` #4)
* Add `BestSingleRoundOfYear` (`RoundId`, `RoundDate`, `CourseName`, `Score`, `Players[]` — supporting ties) to `GroupYearEndReportDto` and display it in a featured gold trophy card linking directly to the round scorecard.

---

## 8. Phased Implementation Roadmap

### Phase 1 — Repo Restructure, .NET 10 Upgrade & 2-Service Infrastructure
- [ ] Add `Directory.Packages.props`; upgrade `TeeTimeTally.API` to stable `.NET 10 LTS` packages; remove `Auth0.ManagementApi` and `MaterializedViewRefresher`; fold `TeeTimeTally.Shared` into `TeeTimeTally.API` (if confirmed).
- [ ] Delete `TeeTimeTally.UI/` BFF project; move `TeeTimeTally.UI/Client/` -> `TeeTimeTally.Web/`.
- [ ] Create `build/Dockerfiles/Web.Dockerfile` (multi-stage Node -> Caddy with SPA fallback) and `build/Railway/web.railway.json`; remove `UI.Dockerfile`, `Vue.Dockerfile`, `ui.railway.json`, `vue.railway.json`.
- [ ] Update `build/docker-compose.yaml` (Postgres 17, Flyway, API, Web), configure env-driven CORS, and remove committed DB password from `appsettings.json`.

### Phase 2 — Auth Simplification & Admin Dashboard API
- [ ] Delete `Auth0Scopes`, `ApplicationAuthorizationPolicyProvider`, `ScopeAuthorizationHandler`, and `ScopeAuthorizationRequirement`.
- [ ] Implement `ICurrentGolferService` (with lazy Auth0 `/userinfo` first-login sync) and `IGroupAuthorizationService`.
- [ ] Refactor all ~25 endpoints to use `[Authorize]` / `[Authorize(Policy = "AdminOnly")]` + `IGroupAuthorizationService`.
- [ ] Add Admin endpoints (`GET /api/admin/golfers`, `PUT /api/admin/golfers/{id}/admin-status`, `PUT /api/admin/golfers/{id}/restore`) and `POST /api/financials/validate`.
- [ ] Fix `CreateGroupEndpoint.cs` SQL alias bug and auto-enroll group creator as Scorer.

### Phase 3 — Simplified Vue 3 SPA, `@auth0/auth0-vue` & Augusta Theme
- [ ] Upgrade `TeeTimeTally.Web` packages, install `@auth0/auth0-vue`, drop `axios`.
- [ ] Delete dead files (`FinancialConfigCard.vue`, starter template files, `primitives/`, `permissions.ts`, `plugins/authentication.ts`).
- [ ] Implement `src/lib/api.ts`, `src/stores/currentUser.ts`, and fixed `src/router/index.ts` using `@auth0/auth0-vue` `authGuard`.
- [ ] Simplify views to call `src/api/*` directly and connect `FinancialEditorCard.vue` to `POST /api/financials/validate`.
- [ ] Build the `/admin` dashboard view and apply the Augusta National theme.

### Phase 4 — Year-End Report Upgrade, Automated Tests & Cutover
- [ ] Add `V3__drop_unused_materialized_views.sql` migration.
- [ ] Refactor `ReportService.cs` (fix `string_agg(DISTINCT ...)`, remove `dynamic`/`::text`) and add **Best Score of the Year + Partner(s)** to API & UI.
- [ ] Add `TeeTimeTally.Tests` (xUnit) covering financial validation, payout math, auth rules, and year-end reports.
- [ ] Execute [Deployment & Cutover Plan](./deployment-plan.md) on Railway `test`, then cut over production.
