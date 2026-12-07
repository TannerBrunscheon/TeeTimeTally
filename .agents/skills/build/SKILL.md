---
name: build
description: >-
  Implement a TeeTimeTally GitHub Issue or feature increment — plan against acceptance criteria,
  write Flyway migrations, .NET 10 API endpoints, xUnit tests, and Vue 3 UI together, and
  verify builds before opening a PR. Use when implementing an issue in GitHub Issues.
---

# Build

Code, tests, and documentation move together. An increment is not done until `dotnet test TeeTimeTally.sln` and `npm --prefix TeeTimeTally.Web run lint:oxlint && npm --prefix TeeTimeTally.Web run build` pass cleanly.

## Workflow

1. **Load context:** Read the relevant GitHub Issue (`gh issue view <num> --repo TannerBrunscheon/TeeTimeTally`), `AGENTS.md`, `TeeTimeTally.API/AGENTS.md`, and `TeeTimeTally.Web/AGENTS.md`. Inspect the existing endpoints, SQL schema (`TeeTimeTally.Database/migrations/`), and Vue components before designing changes.
2. **Plan:** Map each acceptance criterion to the database migration (`V<N>__<slug>.sql`), API endpoints/services, xUnit tests (`TeeTimeTally.Tests`), and Vue components (`TeeTimeTally.Web`). Split non-trivial work into discrete, reviewable increments.
3. **Implement:**
   * **Database:** Ensure Flyway migrations are backward-compatible with existing production rows (`IF NOT EXISTS`, safe defaults). Never put `DELETE` / seed data in `migrations/`.
   * **Backend:** Use strongly typed Dapper queries, `ICurrentGolferService` 3-role authorization (`AdminOnly` / `CanScoreGroup` / `CanViewGroup`), and pure testable builders (`*Builder.cs`) with xUnit tests.
   * **Frontend:** Reuse `apiFetch`, `src/lib/format.ts`, `usePagination`, and Augusta theme variables (`src/assets/theme.css`).
4. **Verify:**
   * `dotnet test TeeTimeTally.sln`
   * `npm --prefix TeeTimeTally.Web run lint:oxlint && npm --prefix TeeTimeTally.Web run build`
   * If a Flyway migration was added: `docker compose -f build/docker-compose.yaml up --build --force-recreate -d flyway` and confirm it migrates cleanly.
5. **Reference issue & report:** Include `Refs #<issue>` in PRs targeting `develop` (so `.github/workflows/issue-lifecycle.yml` transitions the issue `status:in-progress` $\rightarrow$ `status:in-test`) or `Closes #<issue>` in release PRs targeting `main`, update durable `docs/` if architecture changed, and report the exact verification outputs.

## Gotchas

* Keep mechanical refactors separate from behavior changes (`/refactor`).
* Never commit `appsettings.Local.json` or `.env.local`.
