---
phase: architect
step: 2_prd
status: complete
timestamp: 2027-01-01T16:45:30-06:00
source: .agents/plans/01_grill_summary.md
issue: 115
---

## Problem Statement
TeeTimeTally's `.NET 10` API, PostgreSQL schema, `Vue 3` SPA, and test suite work well as a lean vertical-slice architecture, but several structural gaps create risk as the app grows:
- Request validators inject the database source and query PostgreSQL before endpoint handlers run, causing duplicate round-trips, race conditions, and `400` responses that leak entity existence/state before authorization checks execute.
- Every authenticated endpoint duplicates golfer-lookup and `403` null-guard boilerplate, performs two separate queries per request to load the golfer and group memberships, and wraps database calls in repetitive `try/catch` `500` blocks instead of a centralized `ProblemDetails` exception pipeline.
- Frontend TypeScript models are hand-maintained copies of backend DTOs, allowing silent contract drift between the API and SPA.
- End-to-end API behavior (SQL queries, Dapper mappings, PostgreSQL enum casts, `403` vs `404` authorization boundaries, concurrent round finalization) and frontend composable state logic lack automated test coverage.
- Payout reporting parses numeric fields out of JSONB text, score submission loops one `INSERT` per row, several Dapper calls drop `CancellationToken`, group detail loading waterfalls an extra course lookup, and `apiFetch` has no timeout or `401` token-refresh retry for spotty golf-course cellular connections.

## Solution
Deliver five focused, incremental improvements preserving the lean FastEndpoints + Dapper + thin API client design:
1. Keep FluentValidation validators strictly pure (input shape only), moving existence/state/uniqueness enforcement into endpoint transactions backed by PostgreSQL constraints and returning accurate `403`/`404`/`409` responses.
2. Centralize authenticated golfer resolution via a FastEndpoints pre-processor with a typed `HttpContext` accessor, collapse the per-request golfer + membership lookup into a single multi-result query, and standardize error responses with global RFC 7807 `ProblemDetails` and a custom exception handler.
3. Export the `.NET 10` OpenAPI document at build time and generate TypeScript DTO definitions via `openapi-typescript`, keeping existing frontend model files as thin re-exports so contract drift fails the frontend build.
4. Add a `WebApplicationFactory` + `Testcontainers.PostgreSql` (`postgres:18`) integration test suite migrating via a real `flyway/flyway` container, plus a `vitest` frontend test runner wired into CI.
5. Add typed payout columns on `round_payout_summary` (`V6`), replace per-score upsert loops with a single `UNNEST` upsert, propagate `CancellationToken` consistently across Dapper calls, include `defaultCourseName` in `GroupResponse` to eliminate the extra HTTP round-trip, and harden `apiFetch` with a 15s timeout and single `401` silent-refresh retry.

## User Stories
1. As a **System Admin** or **Scorer**, I want unauthorized requests to always return `403` rather than leaking entity existence or round status via `400` validation errors, so that access boundaries stay tight.
2. As a **Scorer** on a golf course with spotty cellular reception, I want API requests to time out cleanly after 15 seconds and transparently retry once if my access token expired, so that I don't get stuck on hung spinners or false sign-out prompts.
3. As a **Scorer** saving 18 holes of team scores, I want all submitted scores persisted atomically in a single batch upsert query, so that round scoring stays fast and race-free.
4. As a **Group Member**, I want group detail pages to render with default course metadata immediately without a chained HTTP request, so that views feel snappier.
5. As a **Maintainer**, I want API/UI DTO drift to fail the frontend build automatically, so that renamed or retyped backend fields never reach production undetected.
6. As a **Maintainer**, I want real PostgreSQL 18 + Flyway integration tests and frontend unit tests running in CI, so that SQL regressions, authorization leaks, and payout/state bugs are caught before merge.
7. As a **Maintainer**, I want standardized RFC 7807 `ProblemDetails` error responses and typed payout summary columns, so that debugging is faster and reporting queries no longer cast JSONB strings at runtime.

## Implementation Decisions
- **Pure Validation Boundary:** Remove database queries and the shared validation-query helper from request validators. Validators enforce only input shape (non-empty GUIDs, hole `1..18`, positive scores, max lengths, no duplicate entries). Endpoint handlers run authorization checks before state/existence checks and rely on PostgreSQL partial unique indexes for uniqueness, returning `403`/`404`/`409` `ProblemDetails`.
- **Auth & Error Pipeline:**
  - Introduce a FastEndpoints `PreProcessor` (`CurrentGolferPreProcessor`) that calls the golfer-sync service, returns `403 ProblemDetails` if missing/inactive, and stores the resolved `CurrentGolferContext` in `HttpContext.Items` via a typed accessor extension.
  - Collapse the golfer row lookup and active group memberships lookup in `CurrentGolferService` into a single `QueryMultipleAsync` round-trip.
  - Register `AddProblemDetails()` and `UseExceptionHandler()` with a custom `IExceptionHandler` returning RFC 7807 responses with `title`, `status`, `detail` (redacted outside Development), and `traceId`, mapping unexpected exceptions to `500` and unmapped PostgreSQL unique violations (`23505`) to a safe fallback `409 Conflict`. Remove redundant per-endpoint `try/catch` `500` wrappers.
- **OpenAPI Contract Codegen:**
  - Export the `.NET 10` OpenAPI document to `openapi.json` consumed by `openapi-typescript` to generate TypeScript declarations.
  - Keep existing frontend model modules as thin re-exports/aliases over generated types so component imports remain stable.
  - Enforce freshness in frontend build/CI scripts.
- **Automated Testing:**
  - Backend integration test harness uses `WebApplicationFactory` and `Testcontainers.PostgreSql` (`postgres:18`) paired with a `flyway/flyway` container on a shared Docker network to run real Flyway migrations, covering SQL/Dapper mappings, PostgreSQL enum casts, `403` vs `404` authorization boundaries, and concurrent round finalization.
  - Frontend adds `vitest` and initial tests covering `apiFetch` timeout/`401` retry handling and complex composable state logic, wired into CI.
- **Schema, Query & Client Ergonomics:**
  - New Flyway migration `V6` adds `skins_winnings`, `cth_winnings`, and `overall_winnings` (`DECIMAL(10, 2) NOT NULL DEFAULT 0.00`) to `round_payout_summary`, backfilled using `ROUND(COALESCE((breakdown->>'<Key>')::numeric, 0), 2)` for keys `SkinsWinnings`, `CthWinnings`, and `OverallWinnings`, keeping `breakdown` JSONB in sync on writes. Update local seed data and payout readers/writers.
  - Replace the per-score upsert loop in score submission with a single `UNNEST` array upsert.
  - Pass `CancellationToken` via `CommandDefinition` consistently across Dapper calls in `CurrentGolferService` and endpoints.
  - Add `defaultCourseName` directly to `GroupResponse` (LEFT JOIN `courses`) so group detail views stop waterfalling a separate course request.
  - Update `apiFetch` to apply a default 15s `AbortSignal.timeout(15000)` (respecting caller signals via `AbortSignal.any`) and perform a single silent-refresh retry on `401`.

## Testing Decisions
- **Unit tests (existing + new):** Verify pure validator shape rules, payout calculator math, and `apiFetch` timeout/retry behavior without network or DB dependencies.
- **Backend integration tests (new):** Test real HTTP calls through `WebApplicationFactory` against PostgreSQL 18 migrated by `flyway/flyway`, focusing on observable HTTP status codes (`401`/`403`/`404`/`409`/`200`), persisted DB state, enum casts, `V6` typed payout columns, and concurrent round finalization.
- **Frontend unit tests (new):** Test `apiFetch` timeout, caller signal cancellation, and single `401` refresh retry (and no infinite retry loop), plus composable state merging/waterfall removal.
- **Build & CI verification:** Backend build/tests (`TreatWarningsAsErrors`), frontend lint/typecheck/build (including OpenAPI codegen drift check), and `vitest` run in GitHub Actions.

## Out of Scope
- Changing domain payout formulas (`RoundPayoutCalculator` math stays identical).
- Redesigning UI layouts or adding new product features beyond the `#115` architectural improvements.
- Replacing Auth0 SPA PKCE authentication or Dapper micro-ORM.
- Breaking changes to public URL routes.
