---
phase: builder
step: builder
status: complete
timestamp: 2027-01-01T16:59:30-06:00
source: .agents/plans/active_plan.md
slice: 3
---

## Files Touched
- Added `TeeTimeTally.Database/migrations/V6__typed_payout_columns.sql` (`skins_winnings`, `cth_winnings`, `overall_winnings` `DECIMAL(10, 2) NOT NULL DEFAULT 0.00`, backfilled from `breakdown` JSONB rounded to 2 decimal places).
- Modified `TeeTimeTally.Database/seeds/R__local_seed.sql`: populated typed payout columns alongside `breakdown`.
- Modified `TeeTimeTally.API/Services/ReportService.cs`: queried `skins_winnings` directly (no JSONB text cast).
- Modified `TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs`: wrote typed payout columns alongside `breakdown` and read typed columns back; propagated `CancellationToken`.
- Modified `TeeTimeTally.API/Endpoints/Rounds/GetRoundByIdEndpoint.cs`: read typed payout columns directly (removed `System.Text.Json` import); propagated `CancellationToken`.
- Modified `TeeTimeTally.API/Endpoints/Rounds/SubmitScoresEndpoint.cs`: replaced per-score `foreach` loop with single `UNNEST` batch upsert; propagated `CancellationToken`.
- Modified `TeeTimeTally.API/Endpoints/Rounds/GetGroupRoundHistoryEndpoint.cs`: propagated `CancellationToken`.
- Modified `TeeTimeTally.API/Endpoints/Groups/GroupContracts.cs` & `GetAllGroupsEndpoint.cs`: added `DefaultCourseName` via `LEFT JOIN courses`.
- Modified `TeeTimeTally.Web/src/models/group.ts`: added `defaultCourseName: string | null`.
- Modified `TeeTimeTally.Web/src/composables/useGroupDetail.ts`: dropped `getCourseById` waterfall call.
- Modified `TeeTimeTally.Web/src/lib/api.ts` & `TeeTimeTally.Web/src/main.ts`: added default `15s` `AbortSignal.timeout(15000)` (combined with caller signal via `AbortSignal.any`) and single `401` retry calling `auth0.getAccessTokenSilently({ cacheMode: 'off' })`.

## Plan Adherence
- All `active_plan.md` items implemented? Yes.
