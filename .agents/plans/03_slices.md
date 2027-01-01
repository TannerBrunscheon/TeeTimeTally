---
phase: architect
step: 3_slices
status: complete
timestamp: 2027-01-01T16:45:45-06:00
source: .agents/plans/02_prd.md
issue: 115
total_slices: 5
approved_by_human: true
---

## Slice 1: Pure Validation Boundaries
- **Type**: AFK
- **Blocked by**: None
- **Acceptance criteria**:
  - [x] No FluentValidation validator in `TeeTimeTally.API/` injects `NpgsqlDataSource` or performs database queries.
  - [x] `TeeTimeTally.API/Endpoints/ValidationQueries.cs` is removed.
  - [x] Existence, state-machine, and uniqueness checks live inside endpoint handlers/transactions, relying on PostgreSQL unique constraints/indexes where applicable and returning accurate `403`, `404`, or `409` responses without leaking entity existence before authorization checks.
  - [x] Pure input-shape validation rules (non-empty GUIDs, hole `1..18`, positive scores, max lengths, duplicate-entry checks) remain intact and covered by unit tests.
  - [x] Backend build and tests pass with zero warnings (`TreatWarningsAsErrors`).

## Slice 2: Auth PreProcessor, Single-Query Context & Global ProblemDetails
- **Type**: AFK
- **Blocked by**: Slice 1
- **Acceptance criteria**:
  - [ ] A FastEndpoints `CurrentGolferPreProcessor` resolves `ICurrentGolferService.GetOrSyncCurrentGolferAsync(ct)`, short-circuits with `403 ProblemDetails` when missing/inactive, and stores `CurrentGolferContext` in `HttpContext.Items` via a typed `HttpContext.GetCurrentGolfer()` accessor.
  - [ ] `CurrentGolferService` collapses golfer lookup and active group membership lookup into a single `QueryMultipleAsync` round-trip per authenticated request and passes `CancellationToken` via `CommandDefinition`.
  - [ ] `Program.cs` registers `AddProblemDetails()` and `UseExceptionHandler()` with a custom `IExceptionHandler` returning RFC 7807 `ProblemDetails` (`title`, `status`, redacted `detail` outside Development, `traceId`), mapping unexpected exceptions to `500` and unmapped PostgreSQL `23505` unique violations to `409 Conflict`.
  - [ ] Repetitive per-endpoint `GetOrSyncCurrentGolferAsync` null-guards and generic `try/catch` `500` wrappers are removed; anonymous `/health` and `/api/health` endpoints remain unaffected.
  - [ ] Backend build and unit tests pass with zero warnings.

## Slice 3: Typed Payout Columns (V6), UNNEST Upserts & Client Ergonomics
- **Type**: AFK
- **Blocked by**: Slice 2
- **Acceptance criteria**:
  - [ ] Flyway migration `V6__typed_payout_columns.sql` adds `skins_winnings`, `cth_winnings`, and `overall_winnings` (`DECIMAL(10, 2) NOT NULL DEFAULT 0.00`) to `round_payout_summary`, backfilling existing rows from `breakdown` JSONB keys `SkinsWinnings`, `CthWinnings`, and `OverallWinnings` rounded to 2 decimal places; `breakdown` JSONB remains populated on writes.
  - [ ] `TeeTimeTally.Database/seeds/R__local_seed.sql`, `CompleteRoundEndpoint.cs`, `GetRoundByIdEndpoint.cs`, and `ReportService.cs` read/write the typed columns instead of casting JSONB text.
  - [ ] `SubmitScoresEndpoint.cs` replaces the per-score `foreach` loop with a single `UNNEST` batch upsert inside the transaction.
  - [ ] Remaining endpoint Dapper calls pass `CancellationToken` via `CommandDefinition`.
  - [ ] `GroupResponse` includes `defaultCourseName` (via `LEFT JOIN courses`), and `useGroupDetail.ts` no longer makes a waterfall `getCourseById` call.
  - [ ] `TeeTimeTally.Web/src/lib/api.ts` applies a default 15s timeout via `AbortSignal.timeout(15000)` (combined with caller `init.signal` via `AbortSignal.any` when supplied) and retries `401` once after a forced silent token refresh before throwing `ApiError`.
  - [ ] Backend build/tests and frontend lint/typecheck/build pass cleanly.

## Slice 4: OpenAPI Build-Time Export & TypeScript Contract Codegen
- **Type**: AFK
- **Blocked by**: Slice 3
- **Acceptance criteria**:
  - [ ] The `.NET 10` OpenAPI document is exported to `TeeTimeTally.Web/openapi.json` via a documented build/script command.
  - [ ] `openapi-typescript` generates `TeeTimeTally.Web/src/models/generated/api-schema.d.ts` from `openapi.json`.
  - [ ] Existing `TeeTimeTally.Web/src/models/*.ts` files act as thin typed re-exports/aliases over the generated schema types with minimal churn across Vue components.
  - [ ] Frontend build / CI verifies generated types stay in sync with the schema so API/UI DTO drift fails at build time.
  - [ ] Frontend lint, typecheck, and production build pass cleanly.

## Slice 5: Integration Test Suite (Testcontainers + Flyway), Frontend Vitest & Docs Sync
- **Type**: AFK
- **Blocked by**: Slice 4
- **Acceptance criteria**:
  - [ ] `TeeTimeTally.Tests/` includes a `WebApplicationFactory` + `Testcontainers.PostgreSql` (`postgres:18`) harness that runs a real `flyway/flyway` container on a shared Docker network to apply `TeeTimeTally.Database/migrations/V*.sql`.
  - [ ] Integration tests cover SQL/Dapper mappings, PostgreSQL enum casts, `V6` typed payout columns, `403` vs `404` vs `409` authorization boundaries, pure validator `400` responses, and concurrent round finalization.
  - [ ] `TeeTimeTally.Web/package.json` includes `vitest` and a `test` script with unit tests covering `apiFetch` timeout/cancellation/`401` single-retry behavior and composable state merging.
  - [ ] GitHub Actions CI runs backend integration tests and frontend `vitest` tests.
  - [ ] Affected docs (`docs/domain/http-endpoints.md`, `docs/architecture/`, `docs/quality/CHANGELOG.md`) are synced to reflect the completed architecture changes.
