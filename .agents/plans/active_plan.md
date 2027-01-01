---
phase: architect
step: 4_active_plan
status: complete
timestamp: 2027-01-01T16:50:00-06:00
source: .agents/plans/03_slices.md
issue: 115
slice: 2
---

## Problem Statement
Authenticated endpoints repeat `currentGolferService.GetOrSyncCurrentGolferAsync(ct)` plus `403` null-guard boilerplate (23 call sites), `CurrentGolferService` makes two separate DB round-trips per authenticated request (`FetchGolferByAuth0IdAsync` + `BuildContextAsync`) and omits `CancellationToken` on Dapper calls, and endpoints duplicate generic `try/catch` `500` blocks instead of relying on centralized RFC 7807 `ProblemDetails` exception handling.

## Proposed Solution
1. **Global `ProblemDetails` + `GlobalExceptionHandler` (`IExceptionHandler`):**
   - Add `TeeTimeTally.API/Middleware/GlobalExceptionHandler.cs` implementing `IExceptionHandler`:
     - Maps unmapped `PostgresException` with `SqlState == "23505"` to `409 Conflict` `ProblemDetails`.
     - Maps all other unhandled exceptions to `500 Internal Server Error` `ProblemDetails` (generic detail outside `Development`; exception message in `Development`; never leaks stack traces or SQL outside `Development`).
     - Always attaches `traceId` (`httpContext.TraceIdentifier`) and logs the exception.
   - Register `AddProblemDetails()` + `AddExceptionHandler<GlobalExceptionHandler>()` and call `app.UseExceptionHandler()` right after `app.UseForwardedHeaders()` in `TeeTimeTally.API/Program.cs`.
2. **Single-Query `CurrentGolferService` + `CancellationToken` Propagation:**
   - Replace the 2-query lookup (`FetchGolferByAuth0IdAsync` + `BuildContextAsync`) on the hot path with a single `QueryMultipleAsync` SQL batch returning both the `golfers` row and active `group_members` rows.
   - Pass `cancellationToken: ct` via `CommandDefinition` to all Dapper calls in `TeeTimeTally.API/Auth/CurrentGolferService.cs`.
3. **`CurrentGolferPreProcessor` + Typed `HttpContext.GetCurrentGolfer()` Accessor:**
   - Add `TeeTimeTally.API/Auth/CurrentGolferPreProcessor.cs` implementing `IGlobalPreProcessor` and `HttpContextExtensions.GetCurrentGolfer(this HttpContext)`.
   - Skip anonymous / unauthenticated requests; otherwise resolve `ICurrentGolferService.GetOrSyncCurrentGolferAsync(ct)`, short-circuit with `403 ProblemDetails` if `null`, and store `CurrentGolferContext` in `HttpContext.Items`.
   - Register globally on FastEndpoints via `config.Endpoints.Configurator` inside `app.UseFastEndpoints(...)` in `TeeTimeTally.API/Program.cs`.
   - Refactor the 23 endpoint call sites to read `HttpContext.GetCurrentGolfer()`, dropping redundant `ICurrentGolferService` constructor injections and null-guards.
4. **Remove Redundant Generic `try/catch` `500` Blocks:**
   - Remove pure log-and-return-`500` `try/catch` wrappers across endpoints (allowing `GlobalExceptionHandler` to handle unexpected exceptions and `await using var transaction` to auto-rollback uncommitted transactions).
   - Preserve explicit domain-specific `catch (PostgresException ex)` blocks where endpoints emit contextual `409`/`400` messages (e.g., `CreateGroupEndpoint`, `UpdateGroupEndpoint`).
5. **Unit Tests:**
   - Add `TeeTimeTally.Tests/GlobalExceptionHandlerTests.cs` verifying `500` redaction outside Development, `23505` → `409` mapping, and `traceId` presence.
   - Add `HttpContext.GetCurrentGolfer()` round-trip & missing-context tests in `TeeTimeTally.Tests/CurrentGolferContextTests.cs`.

## Affected Documents
- None in Slice 2 (API/auth docs sync runs in Slice 5 per `03_slices.md`).

## Affected Code Files
- Add:
  - `TeeTimeTally.API/Middleware/GlobalExceptionHandler.cs`
  - `TeeTimeTally.API/Auth/CurrentGolferPreProcessor.cs`
  - `TeeTimeTally.Tests/GlobalExceptionHandlerTests.cs`
- Modify:
  - `TeeTimeTally.API/Program.cs`
  - `TeeTimeTally.API/Auth/CurrentGolferService.cs`
  - `TeeTimeTally.Tests/CurrentGolferContextTests.cs`
  - Endpoints using `GetOrSyncCurrentGolferAsync` / `GetCurrentGolferAsync` (23 files) and/or generic `try/catch` `500` blocks (`Admin/`, `Courses/`, `Golfer/`, `Groups/`, `Reports/`, `Rounds/`).

## Step-by-Step Implementation
1. Cut branch `refactor/115-s2-auth-problem-details` (already checked out, stacked on Slice 1).
2. Add `GlobalExceptionHandler.cs` and wire `AddProblemDetails` / `AddExceptionHandler` / `UseExceptionHandler` in `Program.cs`.
3. Update `CurrentGolferService.cs` to collapse the hot-path lookup into `QueryMultipleAsync` and propagate `CancellationToken` via `CommandDefinition` throughout.
4. Add `CurrentGolferPreProcessor.cs` + `HttpContext.GetCurrentGolfer()` and register it in `app.UseFastEndpoints` in `Program.cs`.
5. Migrate endpoints to `HttpContext.GetCurrentGolfer()` and remove redundant generic `try/catch` `500` blocks (keeping contextual `23505`/`23503` handlers).
6. Add unit tests for `GlobalExceptionHandler` and `HttpContext.GetCurrentGolfer()`.
7. Run `dotnet build TeeTimeTally.sln --no-restore` and `dotnet test TeeTimeTally.sln --no-build`.

## Verification Strategy
- Zero remaining endpoint calls to `GetOrSyncCurrentGolferAsync` or `GetCurrentGolferAsync` under `TeeTimeTally.API/Endpoints/`.
- Zero `QuerySingleOrDefaultAsync`/`QueryAsync`/`ExecuteScalarAsync` calls in `CurrentGolferService.cs` missing `CommandDefinition(..., cancellationToken: ct)`.
- `dotnet build TeeTimeTally.sln --no-restore` succeeds with `0 Warning(s)`, `0 Error(s)`.
- `dotnet test TeeTimeTally.sln --no-build` passes with all existing + new tests green.
- Anonymous `/health` and `/api/health` Minimal API routes remain untouched and unaffected by `CurrentGolferPreProcessor`.
