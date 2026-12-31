# Architecture Decision Records (ADRs)

Numbered decisions capturing TeeTimeTally's foundational architecture.

## ADR-001: 2-Service Architecture (Caddy + Vue 3 SPA -> Private .NET 10 API -> PostgreSQL)
- **Status:** Accepted (shipped in Milestone `001`)
- **Decision:** Retire the `.NET 8` YARP BFF (`TeeTimeTally.UI`) and Node `http-server` container. Serve the Vue 3 SPA statically via Caddy (`try_files {path} /index.html` for SPA refresh safety) and proxy `/api/*` privately to the stateless `.NET 10 LTS` API.

## ADR-002: Auth0 for Authentication Only; PostgreSQL for Authorization
- **Status:** Accepted (shipped in Milestone `001`)
- **Decision:** Use `@auth0/auth0-vue` SPA PKCE (`localstorage` + Refresh Token Rotation) for AuthN with zero Auth0 RBAC permission scopes. Manage System Admin (`golfers.is_system_admin`), per-group Scorer (`group_members.is_scorer`), and Standard User roles in PostgreSQL and `/admin`.

## ADR-003: Server-Side `NCalcAsync` Financial Formula Validation
- **Status:** Accepted (shipped in Milestone `001`)
- **Decision:** Replace unsafe client-side `new Function(...)` evaluation with `POST /api/financials/validate` backed by `FinancialValidationService` (`NCalcAsync` across `6..30` players).

## ADR-004: Drop Unused Year-End Materialized Views
- **Status:** Accepted (`V3__drop_unused_materialized_views.sql`)
- **Decision:** Remove `MaterializedViewRefresher.cs` and drop the unused materialized views from `V2__year_end_report_views.sql`. Reports query live normalized tables via `ReportService.cs` and pure `YearEndReportBuilder.cs`.

## ADR-005: Railway Infrastructure as Code (`.railway/railway.ts`)
- **Status:** Accepted (shipped in Milestones `014`–`016`)
- **Decision:** Manage both `test` (`develop`) and `prod` (`main`) declaratively in `.railway/railway.ts`, preserving secrets via `preserve()`, removing legacy `build/Railway/*.railway.json`, renaming `Vue` -> `UI`, and wiring `API_INTERNAL_URL` to `http://${{API.RAILWAY_PRIVATE_DOMAIN}}:8080`.

## ADR-006: Library-First Engineering (LFE) & GitHub Issue Board
- **Status:** Accepted (2026-12-31)
- **Decision:** Adopt the LFE protocol (`.agents/GUIDE.md`, `.agents/skills/lfe-*`, `docs/` library, Kilo config) and replace the former Kanban folder board with the native GitHub Issue Board (`python3 .agents/scripts/gh_project.py` + `.github/workflows/issue-lifecycle.yml`).
