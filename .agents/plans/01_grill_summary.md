---
phase: architect
step: 1_grill
status: complete
timestamp: 2027-01-01T16:45:00-06:00
source: n/a
issue: 115
---

## Resolved Decisions
- **Scope:** All 5 sections of GitHub Issue `#115` are in scope as 5 stacked vertical slices.
- **Golfer Resolution Centralization (Option A):** Introduce a FastEndpoints `PreProcessor` (`CurrentGolferPreProcessor`) that calls `ICurrentGolferService.GetOrSyncCurrentGolferAsync(ct)`, short-circuits with `403 ProblemDetails` when the profile is missing/inactive, and stores `CurrentGolferContext` in `HttpContext.Items`, accessed via a typed extension method `HttpContext.GetCurrentGolfer()`.
- **Global `ProblemDetails` & `IExceptionHandler` (Option A):** Register `AddProblemDetails()` + `UseExceptionHandler()` + a custom `IExceptionHandler` in `TeeTimeTally.API/Program.cs`. Return RFC 7807 `ProblemDetails` with `title`, `status`, `detail` (generic outside Development — no stack traces or SQL leaks), and `traceId`. Endpoints keep explicit domain-specific `403`/`404`/`409` responses; `IExceptionHandler` logs and maps unexpected exceptions to `500` plus a fallback `409 Conflict` for unmapped `PostgresException` `23505` unique violations.
- **OpenAPI TypeScript Typegen (Option A):** Build-time OpenAPI export (`TeeTimeTally.Web/openapi.json` exported from `.NET 10` `AddOpenApi()`) + `openapi-typescript` generating `TeeTimeTally.Web/src/models/generated/api-schema.d.ts`. Keep `TeeTimeTally.Web/src/models/*.ts` as thin typed re-exports/aliases to minimize churn across Vue components and fail `npm run build` on contract drift.
- **Integration Test Migration Runner (Option A):** `TeeTimeTally.Tests` uses `WebApplicationFactory` + `Testcontainers.PostgreSql` (`postgres:18`) and runs a real `flyway/flyway` container against the same Docker network to apply `TeeTimeTally.Database/migrations/V*.sql` with full parity (syntax, checksums, PG 18 casts).
- **Typed Payout Columns (`V6`):** Add `skins_winnings`, `cth_winnings`, and `overall_winnings` (`DECIMAL(10, 2) NOT NULL DEFAULT 0.00`) to `round_payout_summary`, backfilled via `ROUND(COALESCE((breakdown->>'...')::numeric, 0), 2)` using exact existing keys `SkinsWinnings`, `CthWinnings`, `OverallWinnings`. Retain `breakdown` JSONB in sync on writes. Update `TeeTimeTally.Database/seeds/R__local_seed.sql`, `CompleteRoundEndpoint.cs`, `GetRoundByIdEndpoint.cs`, and `ReportService.cs`.
- **Frontend `apiFetch` Hardening (Option A):** Default **15s request timeout** via `AbortSignal.timeout(15000)` (combined with caller `init.signal` via `AbortSignal.any` when provided) + **single automatic `401` retry** invoking a fresh silent token refresh (`forceRefresh = true`) before surfacing `ApiError`.

## Affected Modules
- `TeeTimeTally.API/` (validators, `ValidationQueries.cs` removal, `Auth/`, `Endpoints/`, `Services/`, `Program.cs`)
- `TeeTimeTally.Database/` (`migrations/V6__typed_payout_columns.sql`, `seeds/R__local_seed.sql`)
- `TeeTimeTally.Web/` (`package.json`, `openapi.json`, `src/models/`, `src/lib/api.ts`, `src/composables/`, Vitest config & tests)
- `TeeTimeTally.Tests/` (`WebApplicationFactory` + `Testcontainers.PostgreSql` + `flyway/flyway` integration test suite)
- `.github/workflows/` (CI wiring for OpenAPI typegen/check, `vitest`, and integration tests)

## Risk Zones
- **Validation → Endpoint AuthZ Ordering:** Moving DB checks out of FluentValidation changes error codes from `400` to `403`/`404`/`409` on unauthorized/missing/conflicting requests; frontend error handling and integration tests must verify exact status semantics.
- **Auth Pipeline (`CurrentGolferPreProcessor` + `QueryMultipleAsync`):** Touches every authenticated endpoint and per-request identity lookup; must preserve `[AllowAnonymous]` health endpoints and first-login Auth0 sync behavior.
- **Database Migration `V6`:** Must backfill safely on existing rows in `test` and `prod` (where `breakdown` JSONB may hold long repeating decimals from 3-player skin splits).
- **CI Test Runtime:** `Testcontainers.PostgreSql` + `flyway/flyway` requires Docker in CI runners (Ubuntu runners include it natively) and clean container disposal.

## Open Items
- None — no new domain terms or ADRs required.
