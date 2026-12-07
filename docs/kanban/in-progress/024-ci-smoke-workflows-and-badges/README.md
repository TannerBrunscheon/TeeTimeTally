# Card 024 — CI Parity with Musically, Post-Deploy Smoke Suite & README Badges

> **Status:** In Progress (`develop` / Dev)
> **Scope:** `.github/workflows/build.yml`, `.github/workflows/post-deploy-smoke.yml`, `.github/workflows/railway-config.yml`, `scripts/smoke-test.mjs`, `TeeTimeTally.API/Services/HealthStatusBuilder.cs`, `TeeTimeTally.API/Program.cs`, `TeeTimeTally.Tests/HealthStatusBuilderTests.cs`, `README.md`
> **Goal:** Bring TeeTimeTally's GitHub Actions CI, Railway IaC workflow, automated smoke testing, and README status/stack badges up to parity with `Musically` (excluding load-test workflows).

---

## What Changed

1. **Upgraded `build.yml`**:
   - Added `validate-config` job to validate `.agents/hooks.json`, `.agents/scripts/pre-tool-guard.py`, and `.railway/railway.ts` (`npm run typecheck`).
   - Added `compose-smoke` job that boots the full Docker Compose stack (`Postgres 17 + Flyway + .NET 10 API + Caddy Web`), waits for `/api/health` to report `"database":"connected"`, and runs `node scripts/smoke-test.mjs http://127.0.0.1:8080`.
2. **Added `post-deploy-smoke.yml` & `scripts/smoke-test.mjs`**:
   - Runs automatically on `push` to `develop` (plus manual `workflow_dispatch` with configurable `base_url`), waits for the new `commitSha` on `/api/health` when `TeeTimeTally.API` changes (or a rollout window when `TeeTimeTally.Web` changes), and executes the live smoke suite against `https://teetimetallytest.up.railway.app`.
3. **Database-Backed Health Probe (`/health` & `/api/health`)**:
   - Added `HealthStatusBuilder` (`SELECT 1;` readiness check + `RAILWAY_GIT_COMMIT_SHA` reporting) exposed anonymously on both `/health` and `/api/health`, covered by xUnit tests in `HealthStatusBuilderTests.cs`.
4. **Updated `railway-config.yml`**:
   - Upgraded `actions/checkout@v4` to `actions/checkout@v7` across all plan/apply jobs.
5. **README Badges & Docs (`README.md`)**:
   - Added Build, Post-Deploy Smoke (Test), Railway Config IaC, `.NET 10`, `Vue 3`, `PostgreSQL 16`, Live Test, and Live Prod badges, plus smoke-test quick-start usage and branching workflow summary.
