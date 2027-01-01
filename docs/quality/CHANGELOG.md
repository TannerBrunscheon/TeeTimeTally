# Changelog — TeeTimeTally

> Released milestones and notable changes. Older entries roll to [`docs/archive/changelog-history.md`](../archive/changelog-history.md) per `RETENTION_RUNBOOK.md`.

## Unreleased / Adopted on Branch
- **Architecture Improvements (#115, 2027-01-01):** Removed DB queries from all 8 FluentValidation validators and deleted `ValidationQueries.cs` with authZ-before-status ordering (`SubmitScores`, `CompleteRound`); added `CurrentGolferPreProcessor` + `HttpContext.GetCurrentGolfer()`, single-query `QueryMultipleAsync` golfer context lookup, and global RFC 7807 `GlobalExceptionHandler` (`ProblemDetails`); added Flyway `V6__typed_payout_columns.sql` (`skins_winnings`, `cth_winnings`, `overall_winnings`), `V7__case_insensitive_group_name_index.sql` (caught by the new integration test suite), `UNNEST` batch score upserts, `CancellationToken` propagation, `defaultCourseName` on `GroupResponse` (removing `useGroupDetail` waterfall), and `apiFetch` 15s timeout + single `401` refresh retry; added build-time OpenAPI export (`scripts/export-openapi.mjs`) + `openapi-typescript` codegen with CI `check:types` drift gate; added `WebApplicationFactory` + `Testcontainers.PostgreSql` (`postgres:18`) + `flyway/flyway:13-alpine` integration tests (`59/59` passing) and frontend `vitest` suite (`5/5` passing) wired into CI (stacked PRs `#132`–`#135` + Slice 5 PR).
- **Infrastructure Hardening (#113, 2026-12-31):** Added root `.dockerignore`, aligned local Compose and Railway `test` on PostgreSQL 18 (native in-place upgrade), added `api` Compose healthcheck + Caddy `/healthz` + `/version.json`, enforced Caddy CSP/security headers and SPA `no-cache`, added ASP.NET Core per-IP rate limiting (120/min global, 60/min `/api/health`, `/health` exempt) and JSON console logging outside Development, hardened `.railway/railway.ts` (Flyway `DOCKERFILE`/`NEVER`/nested `watchPatterns`, `UI` `/healthz`, `checkSuites: true`), added workflow concurrency/Buildx GHA cache/deterministic `/version.json` smoke polling/`prod` smoke/grouped Dependabot, and refreshed ops/architecture docs (`dotnet test` 39/39, `smoke-test.mjs` 11/11).
- **LFE Framework Adoption (2026-12-31):** Adopted Library-First Engineering (LFE) protocol, 24 `lfe-*` skills, Kilo configuration (`kilo.jsonc`, `.kilo/commands/`), GitHub Issue Board CLI (`.agents/scripts/gh_project.py`), `.github/workflows/issue-lifecycle.yml`, `.github/pull_request_template.md`, and full `docs/` library; retired the former Kanban folder board.

## Shipped Milestones (`main` / Prod)
| Former Card | Title | Summary |
| :--- | :--- | :--- |
| `016` | Rename `Vue` to `UI` & Manage `API_INTERNAL_URL` | Renamed `Vue` -> `UI`, switched IaC to `preserve()`, set `API_INTERNAL_URL`, dropped `test` `VITE_API_URL` (PR #54) |
| `015` | Remove Legacy Railway JSONs | Deleted deprecated `build/Railway/*.railway.json`, updated `watchPatterns`, ignored `.cac-migration.json` (PR #52) |
| `014` | Port TeeTimeTally to Railway IaC | Migrated to `.railway/railway.ts`, dual-environment `railwayapp/config@v1` GitOps, and cutover checklist |
| `012` | Codebase Cleanup & Soundness Audit | 3-player rounding, `CompleteRound` lock, `GroupContracts` `Guid?`, `V5` email index, validators, UI fixes, payout tests |
| `009` | Misc UX & DB Improvements | `?groupId` shortcut, Select All/Clear, 1-tap randomize, pagination, and FK indexes (`V4`) |
| `005` | Kanban Docs Reorganization | Reorganized `docs/` into Kanban folders and enforced PR card-movement rules (PR #45; superseded by LFE + GitHub Issue Board) |
| `004` | Dependency & Runtime Upgrades | FastEndpoints 9, Pinia 4, Flyway 13, Node 26, `vue-tsc` 3.3, `oxlint` 1.95 (PRs #21–#44) |
| `003` | Antigravity Customizations & CI | `AGENTS.md`, `.agents/` skills/subagents/hooks, GitHub Actions CI & Dependabot (PR #20) |
| `002` | Rounds UX & Leaderboard Fixes | Pagination styling, alphabetical member sorting, skins & total-wins fixes (PRs #11–#18) |
| `001` | Platform Modernization & Deployment | `.NET 10`, Vue 3 SPA, Auth0 PKCE, Flyway/Postgres, and Railway `test`/`prod` cutover |
