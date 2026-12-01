# 012 — Codebase Cleanup & Soundness Audit (Critic Findings)

> **Status:** In Progress (`develop` / Dev)  
> **Scope:** `TeeTimeTally.API`, `TeeTimeTally.Database`, `TeeTimeTally.Web`, `TeeTimeTally.Tests`  
> **Source:** Fresh-context Critic subagent audit of `develop`

---

## 1. High Priority (Correctness, Concurrency & Type Safety)

- [x] **Round 3-player team splits before writing `round_payout_summary.breakdown` JSONB**
  - **Where:** `TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs` (lines 246, 282, 293, 300); `TeeTimeTally.API/Services/ReportService.cs` (lines 65–70)
  - **Issue:** Dividing `skinValueAtStake / members.Count` and `payoutPerWinningTeam / members.Count` without rounding writes 28-decimal-place values into `breakdown` JSONB while `total_winnings` is rounded to `DECIMAL(10,2)`.
  - **Fix:** Round per-player `SkinsWinnings`, `OverallWinnings`, and `totalWinnings` with `Math.Round(..., 2, MidpointRounding.AwayFromZero)` before serializing `breakdown`.

- [x] **Eliminate TOCTOU race in `CompleteRoundEndpoint` finalization**
  - **Where:** `TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs` (lines 131–150, 222, 287–307)
  - **Issue:** `roundDetails.Status` is read before `BeginTransactionAsync`, and `UPDATE rounds ... WHERE id = @RoundId AND status = 'Completed'` does not check `rowsAffected`. Concurrent completion requests can collide on `round_payout_summary_round_id_golfer_id_key` (`500`).
  - **Fix:** Start the transaction before reading `rounds`, lock with `SELECT ... FOR UPDATE`, and return `409 Conflict` if `status != 'Completed'` (or check `rowsAffected`).

- [x] **Fix non-nullable `Guid CreatedByGolferId` in `GroupContracts`**
  - **Where:** `TeeTimeTally.API/Endpoints/Groups/GroupContracts.cs` (lines 22, 33, 62); `TeeTimeTally.Database/migrations/V1__init.sql` (line 90); `TeeTimeTally.Web/src/models/group.ts`
  - **Issue:** `groups.created_by_golfer_id` is nullable (`ON DELETE SET NULL`), but `GroupFlatRow` and `GroupResponse` declare non-nullable `Guid`. Any `NULL` row will throw a Dapper cast exception on `GET /api/groups` and `GET /api/groups/{id}`.
  - **Fix:** Change `CreatedByGolferId` to `Guid?` in C# and `string | null` in TypeScript.

---

## 2. Medium Priority (Validation, Constraints & UI State)

- [x] **Make `idx_golfers_unique_active_email` case-insensitive (`V5` migration)**
  - **Where:** `TeeTimeTally.Database/migrations/V1__init.sql` (line 49); `TeeTimeTally.API/Endpoints/Golfer/CreateGolferEndpoint.cs` (lines 78–102); `TeeTimeTally.API/Auth/CurrentGolferService.cs` (line 125)
  - **Issue:** Unique index is case-sensitive (`ON golfers (email)`), while Auth0 linking and search use `LOWER(email)`.
  - **Fix:** Add `V5__case_insensitive_golfer_email_index.sql` creating `ON golfers (LOWER(email)) WHERE is_deleted = FALSE` and normalize emails on insert.

- [x] **Add FluentValidation & constraint error handling to `CreateCourseEndpoint` and `CreateGroupEndpoint`**
  - **Where:** `TeeTimeTally.API/Endpoints/Courses/CreateCourseEndpoint.cs` (lines 9–48); `TeeTimeTally.API/Endpoints/Groups/CreateGroupEndpoint.cs` (lines 16–57, 132–142)
  - **Issue:** Neither endpoint has a `Validator<T>`, allowing empty names, out-of-range `CthHoleNumber` (`1–18`), or invalid `DefaultCourseId` to hit Postgres check/FK constraints (`500`).
  - **Fix:** Add `CreateCourseRequestValidator` and `CreateGroupRequestValidator` (matching `UpdateGroupRequestValidator`) plus `23503` handling.

- [x] **Filter soft-deleted courses in `GetCourseByIdEndpoint`**
  - **Where:** `TeeTimeTally.API/Endpoints/Courses/GetCourseByIdEndpoint.cs` (line 39)
  - **Issue:** Queries `WHERE id = @Id;` without `AND is_deleted = FALSE`.
  - **Fix:** Add `AND is_deleted = FALSE` (historical rounds join `courses` directly and remain unaffected).

- [x] **Fix `Scorecard.vue` `dirtyScores` clearing and `RoundOverviewView.vue` timeout cleanup**
  - **Where:** `TeeTimeTally.Web/src/views/Rounds/Scorecard.vue` (lines 61–64); `TeeTimeTally.Web/src/views/Rounds/RoundOverviewView.vue` (line 69)
  - **Issue:** Clearing a score input sets `localScores` to `null` without clearing `dirtyScores[teamId][holeNumber]`; `RoundOverviewView.vue` doesn't clear previous `setTimeout` handles on repeated saves.
  - **Fix:** Delete/reset the `dirtyScores` entry when cleared and store/clear the timeout handle.

---

## 3. Low Priority (Dead Code, Duplication & Tests)

- [x] **Remove unused local variables**
  - `TeeTimeTally.API/Endpoints/Groups/GroupManagement/AddGolfersToGroupEndpoint.cs` (lines 138–155 — unused `response` alongside `finalResponse`)
  - `TeeTimeTally.API/Services/YearEndReportBuilder.cs` (line 50 — unused `playersById`)
- [x] **Extract shared `ValidationQueries` helper**
  - Consolidate duplicated `GroupExistsAndIsActiveAsync`, `GolferExistsAndIsActiveAsync`, and `CourseExistsAndIsActiveAsync` across `UpdateGroupEndpoint`, `AddGolfersToGroupEndpoint`, `RemoveGolfersFromGroupEndpoint`, `SetGroupMemberScorerStatusEndpoint`, and `StartRoundEndpoint`.
- [ ] **Drop redundant `updated_at = NOW()` assignments**
  - `trigger_set_timestamp()` in `V1__init.sql` already updates `updated_at` on every `UPDATE` for `golfers`, `courses`, `groups`, `rounds`, and `round_teams` (removed in `UpdateGroupEndpoint` and `CompleteRoundEndpoint`; remaining delete/admin endpoints still set it).
- [x] **Extract pure `RoundPayoutCalculator` and add unit tests**
  - Move payout math out of `CompleteRoundEndpoint.cs` (lines 225–285) and add xUnit tests covering 6–30 players, 2- vs 3-person team splits, carryover skins, CTH payouts, and tie overrides.
- [x] **Return DB `created_at` in `StartRoundEndpoint`**
  - Change `RETURNING id;` to `RETURNING id, created_at;` in `StartRoundEndpoint.cs` (lines 147, 216) instead of `DateTime.UtcNow`.
