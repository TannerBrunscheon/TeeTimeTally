# 001 — Platform Modernization & Deployment

> **Status:** Done (`main` / Prod)

## Summary
Modernized TeeTimeTally from legacy `.NET 8` / old hosting into a unified `.NET 10` Minimal API (FastEndpoints + Dapper + PostgreSQL + Flyway) and `Vue 3` + `TypeScript` + `Auth0 PKCE` SPA deployed on Railway (`test` and `prod` environments).

## Supporting Files
- [modernization-plan.md](./modernization-plan.md) — Architecture, database schema, API/Web modernization phases, and checklist.
- [deployment-plan.md](./deployment-plan.md) — Railway `test`/`prod` setup, Auth0 SPA configuration, and cutover runbook.
