---
phase: architect
step: 4_active_plan
status: complete
timestamp: 2027-01-01T16:56:00-06:00
source: .agents/plans/03_slices.md
issue: 115
slice: 3
---

## Problem Statement
Several targeted data and client inefficiencies remain:
- `ReportService.cs`, `CompleteRoundEndpoint.cs`, and `GetRoundByIdEndpoint.cs` parse payout components out of `round_payout_summary.breakdown` JSONB text instead of querying typed numeric columns.
- `SubmitScoresEndpoint.cs` executes one `INSERT ... ON CONFLICT` round-trip per score in a `foreach` loop instead of a single `UNNEST` batch upsert.
- Some endpoint Dapper calls still omit `CancellationToken` via `CommandDefinition`.
- `GroupResponse` omits `defaultCourseName`, forcing `useGroupDetail.ts` to waterfall a third HTTP request (`getCourseById`).
- `TeeTimeTally.Web/src/lib/api.ts` has no default request timeout or `401` silent-token-refresh retry for spotty golf-course cellular connections.

## Proposed Solution
1. **Typed Payout Columns (`V6` Flyway migration):**
   - Add `TeeTimeTally.Database/migrations/V6__typed_payout_columns.sql` adding `skins_winnings`, `cth_winnings`, and `overall_winnings` (`DECIMAL(10, 2) NOT NULL DEFAULT 0.00`) to `round_payout_summary`.
   - Backfill existing rows from `breakdown` JSONB keys `SkinsWinnings`, `CthWinnings`, and `OverallWinnings` rounded to 2 decimal places (`ROUND(COALESCE((breakdown->>'<Key>')::numeric, 0), 2)`).
   - Keep `breakdown` JSONB populated in sync on writes for future extensibility.
   - Update `TeeTimeTally.Database/seeds/R__local_seed.sql`, `CompleteRoundEndpoint.cs`, `GetRoundByIdEndpoint.cs`, and `ReportService.cs` to read/write the typed columns directly (no JSONB string parsing in reporting).
2. **Batch Score Upserts (`UNNEST`):**
   - Replace the `foreach` loop in `SubmitScoresEndpoint.cs` with a single `INSERT INTO round_scores (...) SELECT @RoundId, t.team_id, t.hole_number::smallint, t.score::smallint, NOW(), FALSE, 0.00 FROM UNNEST(@TeamIds, @HoleNumbers, @Scores) AS t(team_id, hole_number, score) ON CONFLICT (round_team_id, hole_number) DO UPDATE SET ...`.
3. **Consistent `CancellationToken` Propagation:**
   - Wrap remaining Dapper calls in `Rounds/` and `Groups/` endpoints touched in this slice (`StartRoundEndpoint`, `SubmitScoresEndpoint`, `CompleteRoundEndpoint`, `GetRoundByIdEndpoint`, `GetGroupRoundHistoryEndpoint`) with `new CommandDefinition(..., cancellationToken: ct)`.
4. **Eliminate Group Detail Waterfall:**
   - Add `string? DefaultCourseName` to `GroupResponse`, `GroupFlatRow`, and `GroupQueries.SelectColumns` via `LEFT JOIN courses c ON g.default_course_id = c.id AND c.is_deleted = FALSE` (updating `GetAllGroupsEndpoint.cs` too since it reuses `GroupQueries.SelectColumns`).
   - Add `defaultCourseName: string | null;` to `Group` in `TeeTimeTally.Web/src/models/group.ts`.
   - Update `TeeTimeTally.Web/src/composables/useGroupDetail.ts` to use `loadedGroup.defaultCourseName ?? 'N/A'` and drop the `coursesApi.getCourseById` call.
5. **Harden `apiFetch` for Mobile Networks:**
   - Change `TokenProvider` signature to `(options?: { forceRefresh?: boolean }) => Promise<string | undefined>` (backwards-compatible with zero-arg callers; update `registerTokenProvider` call site to pass `cacheMode: 'off'` when `forceRefresh` is true).
   - Apply a default `15000ms` timeout via `AbortSignal.timeout(15000)` (combined with caller `init.signal` via `AbortSignal.any` when provided).
   - On HTTP `401` (when `tokenProvider` is registered and not already retried), call `tokenProvider({ forceRefresh: true })` and retry the request **once** before throwing `ApiError`.

## Affected Documents
- None in Slice 3 (docs sync runs in Slice 5 per `03_slices.md`).

## Affected Code Files
- Add:
  - `TeeTimeTally.Database/migrations/V6__typed_payout_columns.sql`
- Modify:
  - `TeeTimeTally.Database/seeds/R__local_seed.sql`
  - `TeeTimeTally.API/Services/ReportService.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/GetRoundByIdEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/SubmitScoresEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/StartRoundEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/GetGroupRoundHistoryEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Groups/GroupContracts.cs`
  - `TeeTimeTally.API/Endpoints/Groups/GetAllGroupsEndpoint.cs`
  - `TeeTimeTally.Web/src/models/group.ts`
  - `TeeTimeTally.Web/src/composables/useGroupDetail.ts`
  - `TeeTimeTally.Web/src/lib/api.ts`
  - Auth token provider registration file (identified via `registerTokenProvider` grep)

## Step-by-Step Implementation
1. Cut branch `refactor/115-s3-payouts-unnest-client` (already checked out, stacked on Slice 2 PR `#133`).
2. Add `V6__typed_payout_columns.sql` and update `R__local_seed.sql`.
3. Update `ReportService.cs`, `CompleteRoundEndpoint.cs`, and `GetRoundByIdEndpoint.cs` to read/write typed payout columns.
4. Replace the per-score loop in `SubmitScoresEndpoint.cs` with `UNNEST` batch upsert and propagate `CancellationToken` via `CommandDefinition` across the touched Round endpoints.
5. Add `DefaultCourseName` to `GroupContracts.cs` / `GetAllGroupsEndpoint.cs`, update `group.ts`, and remove the waterfall call in `useGroupDetail.ts`.
6. Harden `apiFetch` in `api.ts` (15s timeout + single `401` retry with `forceRefresh: true`) and wire `forceRefresh` at the `registerTokenProvider` call site.
7. Run `dotnet build TeeTimeTally.sln --no-restore && dotnet test TeeTimeTally.sln --no-build` and `npm --prefix TeeTimeTally.Web run lint:oxlint && npm --prefix TeeTimeTally.Web run build`.

## Verification Strategy
- `dotnet build TeeTimeTally.sln --no-restore`: `0 Warning(s)`, `0 Error(s)`.
- `dotnet test TeeTimeTally.sln --no-build`: all 54+ unit tests pass.
- `npm --prefix TeeTimeTally.Web run lint:oxlint && npm --prefix TeeTimeTally.Web run build`: passes cleanly.
- Zero JSONB text casting (`breakdown::jsonb ->>`) remains in `ReportService.cs`.
- Zero `getCourseById` call remains in `useGroupDetail.ts`.
