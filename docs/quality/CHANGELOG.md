# Changelog — TeeTimeTally

> Released milestones and notable changes. Older entries roll to [`docs/archive/changelog-history.md`](../archive/changelog-history.md) per `RETENTION_RUNBOOK.md`.

## Unreleased / Adopted on Branch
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
