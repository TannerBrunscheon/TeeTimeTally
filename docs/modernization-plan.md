# TeeTimeTally Modernization Runbook & Architecture Spec

> **Purpose:** Living engineering reference & tracker for the agent and repo owner. Refer to this document and [deployment-plan.md](./deployment-plan.md) before starting or closing each phase, and update checkboxes / decisions as work progresses.  
> **Companion Document:** [Deployment & User/Agent Handoff Plan](./deployment-plan.md)

---

## 1. Non-Negotiable Invariants & Guardrails

Always verify these hold before writing code, opening PRs, or proposing commands:

1. **Zero Production Data Access:** Never query, dump, mutate, or connect to production Postgres. All agent work runs against local Docker Compose (seeded) or isolated Railway `test`.
2. **2-Service Architecture (2A):**
   * **Service 1 (`TeeTimeTally.Web`):** Simplified Vue 3 + TypeScript + Vite SPA built via multi-stage Docker and served statically by Caddy (`try_files {path} /index.html` — fixes refresh 404s permanently).
   * **Service 2 (`TeeTimeTally.API`):** Stateless `.NET 10 LTS` FastEndpoints + Dapper + Npgsql REST API.
   * **Retire completely:** `TeeTimeTally.UI` (.NET 8 YARP BFF) and `vue-client` (Node `http-server`).
3. **AuthN vs. AuthZ Split:**
   * **Auth0 = Authentication ONLY** (`@auth0/auth0-vue` PKCE SPA flow, standard `openid profile email offline_access` scopes, zero Auth0 RBAC scopes/permissions).
   * **PostgreSQL + In-App `/admin` Dashboard = Authorization** (`Admin` via `golfers.is_system_admin`, `Per-Group Scorer` via `group_members.is_scorer`, `Standard User` for all other authenticated golfers).
4. **No Secrets or Tokens in Logs or Git:** Never log raw JWTs/Bearer tokens, never commit `DBConnectionString` passwords in `appsettings.json`, never commit `.env` secrets.
5. **Preserve Core Golf Domain Math:** Financial formula validation (6–30 players via `NCalcAsync`), skins rollover, CTH payout, overall winner tie override, and soft-delete semantics (`is_deleted = FALSE` partial unique indexes).

---

## 2. Open Decisions to Confirm Before Phase 2

Track answers here as they are decided:

| # | Question | Default Proposal | Decision |
| :---: | :--- | :--- | :--- |
| D1 | Who can **create new groups**? | Any authenticated user (auto-added to `group_members` with `is_scorer = TRUE`) | **Yes** (Confirmed) |
| D2 | Who can **create/delete courses**? | System Admins only (all authenticated users can read/search courses) | **Yes** (Confirmed) |
| D3 | Fold `TeeTimeTally.Shared` into `TeeTimeTally.API`? | Yes — after deleting `Auth0Scopes.cs` and `TeeTimeTally.UI`, only 1 DTO file remains (`GroupYearReportDtos.cs`) | **Yes** (Confirmed) |
| D4 | Add optional `Auth__BootstrapAdminEmail` env var for fresh dev/test DBs? | Yes — promotes matching verified user on login if not already Admin (zero manual SQL needed) | **Yes** (Confirmed) |

---

## 3. Target Repository Map & File Inventory

### Target Layout
```text
TeeTimeTally/
├── Directory.Packages.props          # NEW: Centralized NuGet versions (.NET 10 LTS)
├── TeeTimeTally.sln                  # UPDATE: Remove UI (and Shared if D3=Yes), add Tests
├── docs/
│   ├── modernization-plan.md         # THIS FILE
│   └── deployment-plan.md            # User <-> Agent deployment & handoff runbook
├── TeeTimeTally.API/                 # Service 2: .NET 10 LTS API
├── TeeTimeTally.Database/            # Flyway SQL migrations (V1, V2, NEW V3) & seeds
├── TeeTimeTally.Tests/               # NEW: xUnit tests (financials, payouts, auth, reports)
├── TeeTimeTally.Web/                 # Service 1: Moved & simplified from TeeTimeTally.UI/Client
└── build/
    ├── docker-compose.yaml           # UPDATE: Postgres 17 + Flyway + API + Web
    ├── Dockerfiles/
    │   ├── API.Dockerfile            # UPDATE: .NET 10 LTS stable
    │   ├── Web.Dockerfile            # NEW: node:22-alpine -> caddy:2-alpine + Caddyfile
    │   └── Flyway.Dockerfile         # KEEP (update version if needed)
    └── Railway/
        ├── api.railway.json          # UPDATE watchPatterns
        └── web.railway.json          # NEW: replaces ui.railway.json & vue.railway.json
```

### Files to Delete (Verified During Audit)
* **BFF & Legacy Containers:**
  * Entire `TeeTimeTally.UI/` .NET project (after relocating `TeeTimeTally.UI/Client/` -> `TeeTimeTally.Web/`)
  * `build/Dockerfiles/UI.Dockerfile`, `build/Dockerfiles/Vue.Dockerfile`
  * `build/Railway/ui.railway.json`, `build/Railway/vue.railway.json`
* **22-Scope RBAC Plumbing:**
  * `TeeTimeTally.Shared/Auth/Auth0Scopes.cs`, `TeeTimeTally.Shared/Auth/Auth0ClaimTypes.cs`
  * `TeeTimeTally.API/Identity/ApplicationAuthorizationPolicyProvider.cs`
  * `TeeTimeTally.API/Identity/ScopeAuthorizationHandler.cs`
  * `TeeTimeTally.API/Identity/ScopeAuthorizationRequirement.cs`
* **Unused Backend Code & Packages:**
  * `Auth0.ManagementApi` package reference in `TeeTimeTally.API.csproj`
  * `TeeTimeTally.API/Services/MaterializedViewRefresher.cs` (views never queried by `ReportService.cs`)
* **Dead / Over-Engineered Frontend Files (inside `TeeTimeTally.Web/src/`):**
  * `views/Groups/GroupDetail/FinancialConfigCard.vue` (493 unused duplicate lines)
  * `components/HelloWorld.vue`, `TheWelcome.vue`, `WelcomeItem.vue`, `components/icons/Icon*.vue`, `views/AboutView.vue`
  * `assets/base.css`, `assets/main.css` (default Vue starter CSS clashing with Bootstrap)
  * `primitives/result.ts`, `primitives/error.ts`
  * `models/auth/permissions.ts`, `models/auth/role.ts`, `plugins/authentication.ts`
  * `utils/httpClient.ts`, `composables/useHttpClient.ts`, `axios` dependency
  * Heavy server-state Pinia stores (`stores/groups.ts`, `stores/rounds.ts`, `stores/courses.ts`, `stores/golfers.ts`) — replaced by thin `src/api/*.ts` modules + `src/stores/currentUser.ts`

---

## 4. Known Audit Bugs to Eliminate (Reference Checklist)

Keep track of every verified defect found during the initial codebase audit:

- [x] **SEC-1 (Critical):** Raw JWT logged at `Information` level (`TeeTimeTally.UI/Program.cs:39`) -> *resolved by deleting `TeeTimeTally.UI`*.
- [x] **SEC-2:** Disabled TLS validation client `NoSslVerificationClient` (`TeeTimeTally.UI/Program.cs:141-145`) -> *resolved by deleting `TeeTimeTally.UI`*.
- [x] **SEC-3:** Hardcoded DB password in `TeeTimeTally.API/appsettings.json:11` -> *moved out of `appsettings.json`*.
- [x] **SEC-4:** Hardcoded `localhost` CORS & duplicate `app.UseCors()` (`TeeTimeTally.API/Program.cs:128,146,158`) -> *replaced with single config-driven `Cors:AllowedOrigins`*.
- [x] **BUG-1 (Refresh 404 + Redirect):** `Vue.Dockerfile` `http-server` lacks SPA fallback + `plugins/authentication.ts` `async install()` race + non-existent `'authentication-login'` route (`router/index.ts:126`) -> *resolved by Caddy `try_files` + `@auth0/auth0-vue` `authGuard`*.
- [x] **BUG-2 (`CreateGroupEndpoint.cs:157-191`):** SQL aliases `GfcId`/`GfcGroupId` mismatch C# reads `resultRow.activeconfig_id`, so `ActiveFinancialConfiguration` is always null on create; also auto-add creator to `group_members` with `is_scorer = TRUE`.
- [x] **BUG-3 (`ReportService.cs:389`):** `string_agg(rp.golfer_id::text, ',' ORDER BY rp.golfer_id)` is missing `DISTINCT`, repeating each golfer UUID 18 times in the team composition key over the hole-scores join.
- [x] **BUG-4 (Dead Materialized Views):** `V2__year_end_report_views.sql` + `MaterializedViewRefresher.cs` refresh two MVs that `ReportService.cs` never reads -> *remove refresher, drop MVs in Flyway `V3`*.
- [x] **BUG-5 (Router/Nav Permission Typos):** Duplicate `/courses` route block (`router/index.ts:14-25` & `90-113`), `courses-index` checks `ManageRoundCth`, `course-index` typo `requiredPermission`, `App.vue:53` Groups link checks `ReadCourses` -> *all eliminated by new 3-role model*.
- [x] **BUG-6 (Client-Side `new Function` Eval):** `FinancialEditorCard.vue` duplicates backend `FinancialValidationService.cs` with `new Function(...)` -> *replace with `POST /api/financials/validate`*.
- [x] **DEBT-1 (Framework/Package Drift):** Mixed `net8.0` / `net10.0`, `JwtBearer 10.0.0-preview.3`, `FastEndpoints.Security 6.2.0-beta.3`, mismatched `Swashbuckle 6.4.0`/`8.1.2` -> *unified on stable `.NET 10 LTS` + `Directory.Packages.props` + `Microsoft.AspNetCore.OpenApi` + `Scalar.AspNetCore` + `NCalcAsync 7.6.0` (fixed GHSA-3w5p-95mh-gq75)*.

---

## 5. Detailed Design Reference

### 5.1 Backend Auth Services (`TeeTimeTally.API/Auth/`)
* **`ICurrentGolferService` (Scoped, per-request cached):**
  * Reads `sub` (`ClaimTypes.NameIdentifier`) from validated Auth0 JWT.
  * Queries `golfers` + `group_members` (where `is_scorer = TRUE`) for `CurrentGolferContext(Id, Auth0UserId, FullName, Email, IsSystemAdmin, ScorerGroupIds)`.
  * **Lazy First-Login Sync:** If no `golfers` row exists for `sub`, calls `GET https://{Auth0:Domain}/userinfo` once with the caller's Bearer token to obtain verified `email`/`name`, links an unlinked active row by email or inserts a new golfer, and returns the context.
* **`IGroupAuthorizationService` (Scoped):**
  * `RequireAdminAsync()` -> checks `IsSystemAdmin`
  * `RequireGroupScorerAsync(Guid groupId)` -> checks `IsSystemAdmin || ScorerGroupIds.Contains(groupId)`
  * `RequireGroupMemberAsync(Guid groupId)` -> checks `IsSystemAdmin || is member of groupId`
* **Policies in `Program.cs`:**
  * Default `[Authorize]` = valid Auth0 JWT (Standard User).
  * `[Authorize(Policy = "AdminOnly")]` = custom requirement delegating to `ICurrentGolferService.IsSystemAdmin`.
* **New Admin Endpoints (`TeeTimeTally.API/Endpoints/Admin/`):**
  * `GET /api/admin/golfers` (search/list all golfers including soft-deleted + group scorer counts)
  * `PUT /api/admin/golfers/{Id:guid}/admin-status` (`{ isSystemAdmin: bool }` — guard against removing own admin status)
  * `PUT /api/admin/golfers/{Id:guid}/restore` (reactivate soft-deleted golfer)
* **New Financial Validation Endpoint:**
  * `POST /api/financials/validate` -> runs `FinancialValidationService` for 6–30 players and returns per-player-count simulation rows + validation errors.

### 5.2 Simplified Vue 3 Architecture (`TeeTimeTally.Web/src/`)
* **Auth (`src/main.ts` + `src/stores/currentUser.ts`):**
  * `createAuth0({ domain, clientId, authorizationParams: { redirect_uri: window.location.origin, audience }, useRefreshTokens: true, cacheLocation: 'localstorage' })` *(required for iOS Safari ITP reliability on the golf course)*.
  * Routes use `@auth0/auth0-vue` `authGuard` + lightweight `requiresAdmin` guard (awaits `currentUser.ensureLoaded()`).
* **API Client (`src/lib/api.ts`):**
  * ~40-line `apiFetch<T>(path, options)` attaching `Authorization: Bearer <token>` from `getAccessTokenSilently()` and throwing typed `ApiError` from RFC 7807 `ProblemDetails`.
  * Thin endpoint modules (`src/api/golfers.ts`, `groups.ts`, `rounds.ts`, `courses.ts`, `reports.ts`, `admin.ts`) called directly by views.
* **Augusta National Design System (`src/assets/theme.css`):**
  * Augusta Green `#006747` (navbar, card headers, primary buttons)
  * Deep Pine `#004B34` (table headers, hover/active states)
  * Masters Gold `#F2C75C` (trophy badges, leaderboard accents, active indicators)
  * Clubhouse Cream `#F7F6F0` (page background) + `#FFFFFF` cards + `#E2E6DF` borders
  * Serif display headings (*Playfair Display* / *Merriweather*) + crisp sans-serif body + `tabular-nums` for scorecards & payouts.
* **Year-End Report Addition (`Todos.md` #4):**
  * `BestSingleRoundDto(Guid RoundId, DateOnly RoundDate, string CourseName, int Score, List<TeamMemberDto> Players)` (returned as `List<BestSingleRoundDto>` to handle ties cleanly) rendered as a featured gold trophy card linking to the round overview.

---

## 6. Git Branching & PR Review Workflow

All implementation work uses a **parent feature branch + per-phase sub-feature PRs** so every phase can be reviewed cleanly before landing in `develop`:

```text
develop
 └── feature/modernization                         # Parent integration branch
      ├── feature/modernization-phase-1-infra      # PR -> feature/modernization
      ├── feature/modernization-phase-2-auth       # PR -> feature/modernization
      ├── feature/modernization-phase-3-web        # PR -> feature/modernization
      └── feature/modernization-phase-4-reports    # PR -> feature/modernization
```

1. `[Agent]` branches each phase off `feature/modernization` into `feature/modernization-phase-<n>-<slug>`.
2. When a phase is verified locally, `[Agent]` pushes the sub-branch and opens a GitHub PR via `gh pr create` targeting `feature/modernization` (updating checkboxes in this runbook in the same PR).
3. `[User]` reviews & merges the sub-PR into `feature/modernization`.
4. Once all phases are merged into `feature/modernization` and Gate 2 passes, `[Agent]` opens a PR from `feature/modernization` -> `develop` (triggers Railway `test` deployment).
5. After Railway `test` QA sign-off (Gate 4), `[User]` promotes `develop` -> `main` for production.

---

## 7. Master Phase Tracker (Update As Work Proceeds)

> **Ownership Tags:** `[Agent]` = executed in code/git/local Docker · `[User]` = executed in Auth0/Railway/GitHub · `[Both]` = interactive review/QA

### Phase 0 — Planning & Decisions
- [x] `[Both]` Audit codebase, weigh trade-offs, lock Architecture 2A + Auth0 AuthN + Postgres/Dashboard AuthZ
- [x] `[Agent]` Add `docs/modernization-plan.md` and `docs/deployment-plan.md` on branch `docs/modernization-plan` (PR #4)
- [x] `[User]` Confirm open decisions **D1–D4** (Section 2) & merge PR #4 into `develop`
- [x] `[Agent]` Create parent branch `feature/modernization` from updated `develop`

### Phase 1 — Repo Restructure, .NET 10 LTS Upgrade & 2-Service Infrastructure
*Branch: `feature/modernization-phase-1-infra` -> PR into `feature/modernization`*
- [x] `[Agent]` Create `Directory.Packages.props`; upgrade `TeeTimeTally.API` to stable `.NET 10 LTS` packages (`FastEndpoints 6.2.0`, `JwtBearer 10.0.15`, `Npgsql 10.0.4`, `Dapper 2.1.100`, `NCalcAsync 7.6.0`, `Microsoft.AspNetCore.OpenApi 10.0.15`, `Scalar.AspNetCore 3.3.0`); remove `Auth0.ManagementApi` & `MaterializedViewRefresher`
- [x] `[Agent]` Delete `TeeTimeTally.UI/` BFF project; move `TeeTimeTally.UI/Client/` -> `TeeTimeTally.Web/`; fold `TeeTimeTally.Shared` into `TeeTimeTally.API`; update `TeeTimeTally.sln`
- [x] `[Agent]` Add `build/Dockerfiles/Web.Dockerfile` (`node:22-alpine` -> `caddy:2-alpine` + `Caddyfile` SPA fallback) and `build/Railway/web.railway.json`; remove `UI.Dockerfile`, `Vue.Dockerfile`, `ui.railway.json`, `vue.railway.json`
- [x] `[Agent]` Update `build/docker-compose.yaml` (Postgres 17, Flyway, API, Web), configure env-driven CORS & `/health` in `Program.cs`, remove DB password from `appsettings.json`
- [x] `[Agent]` Verify `dotnet build` (`Release` publish), `npm run build`, and `docker compose config` pass locally; push & open Phase 1 PR -> `feature/modernization`
- [x] `[User]` Review & merge Phase 1 PR

### Phase 2 — Auth Simplification, Bug Fixes & Admin API
*Branch: `feature/modernization-phase-2-auth` -> PR into `feature/modernization`*
- [x] `[User]` **Handoff Gate 1** in [deployment-plan.md](./deployment-plan.md): create parallel Auth0 SPA app & fill local configs
- [x] `[Agent]` Delete `Auth0Scopes`, `ApplicationAuthorizationPolicyProvider`, `ScopeAuthorizationHandler`, `ScopeAuthorizationRequirement`, and legacy `EnsureGolferProfileEndpoint`
- [x] `[Agent]` Implement `ICurrentGolferService` (with lazy Auth0 `/userinfo` sync + `Auth:BootstrapAdminEmail`) and `AdminOnly` authorization policy
- [x] `[Agent]` Refactor all API endpoints to `[Authorize]` / `[Authorize(Policy = AuthPolicies.AdminOnly)]` + `CurrentGolferContext` (`CanScoreGroup` / `CanViewGroup` / `IsAnyScorerOrAdmin`)
- [x] `[Agent]` Add `/api/admin/golfers*` endpoints and `POST /api/financials/validate`
- [x] `[Agent]` Fix `CreateGroupEndpoint.cs` SQL alias bug (BUG-2) and auto-add group creator as Scorer
- [x] `[Agent]` Verify `dotnet build` & `docker compose build api`, push & open Phase 2 PR -> `feature/modernization`
- [x] `[User]` Review & merge Phase 2 PR

### Phase 3 — Simplified Vue 3 SPA, `@auth0/auth0-vue` & Augusta Theme
*Branch: `feature/modernization-phase-3-web` -> PR into `feature/modernization`*
- [x] `[Agent]` Upgrade `TeeTimeTally.Web` packages, install `@auth0/auth0-vue`, drop `axios` & dead files
- [x] `[Agent]` Implement `src/lib/api.ts`, `src/stores/currentUser.ts`, thin `src/api/*.ts`, and clean `src/router/index.ts` (fixes BUG-1 & BUG-5)
- [x] `[Agent]` Simplify views to drop `Result<T>` & server-state Pinia stores; wire `FinancialEditorCard.vue` to `POST /api/financials/validate` (fixes BUG-6)
- [x] `[Agent]` Build `/admin` dashboard view (golfers list, Admin toggle, soft-delete/restore)
- [x] `[Agent]` Apply Augusta National UI theme across navbar, cards, tables, buttons, and mobile Scorecard
- [x] `[Both]` **Handoff Gate 2:** Local end-to-end verification via Docker Compose + Auth0 SPA login
- [x] `[Agent]` Push & open Phase 3 PR -> `feature/modernization`
- [x] `[User]` Review & merge Phase 3 PR

### Phase 4 — Year-End Report Upgrade, Automated Tests & `test` Deployment
*Branch: `feature/modernization-phase-4-reports` -> PR into `feature/modernization`, then PR `feature/modernization` -> `develop`*
- [x] `[Agent]` Add Flyway `V3__drop_unused_materialized_views.sql` (fixes BUG-4)
- [x] `[Agent]` Refactor `ReportService.cs` (fix `string_agg(DISTINCT ...)` BUG-3, remove `dynamic`/`::text` hacks) & add **Best Score of the Year + Partner(s)** to API + `GroupYearEndReport.vue`
- [x] `[Agent]` Add `TeeTimeTally.Tests` (xUnit) covering financial validation, skins/CTH payouts, authorization rules, and `ReportService`
- [x] `[Agent]` Verify `dotnet test` + full Docker Compose build, push & open Phase 4 PR -> `feature/modernization`
- [x] `[User]` Review - [ ] `[User]` Review & merge Phase 4 PR, then review & merge `feature/modernization` -> `develop` merge Phase 4 PR
- [ ] `[User]` Review - [ ] `[User]` Review & merge Phase 4 PR, then review & merge `feature/modernization` -> `develop` merge `feature/modernization` -> `develop`
- [ ] `[Both]` Execute **Handoff Gates 3 & 4** in [deployment-plan.md](./deployment-plan.md) (Railway `test` update & QA sign-off)
- [ ] `[User]` Execute **Handoff Gate 5** in [deployment-plan.md](./deployment-plan.md) (PR `develop` -> `main`, production promotion & post-cutover cleanup)
