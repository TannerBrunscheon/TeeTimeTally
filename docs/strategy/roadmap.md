# Product Roadmap — TeeTimeTally

> Active proposals migrated from the retired Kanban `todo/` board (2026-12-31). Track live execution on the [GitHub Issue Board](https://github.com/TannerBrunscheon/TeeTimeTally/issues) via `python3 .agents/scripts/gh_project.py`.

## Proposed Initiatives

### `006` — Hole-by-Hole Scoring View & Real-Time SSE Scoreboard
- **Scope:** `TeeTimeTally.API` (`RoundEventBroadcaster.cs`, `StreamRoundEventsEndpoint.cs`, publish hooks in `SubmitScoresEndpoint.cs` & `CompleteRoundEndpoint.cs`), `TeeTimeTally.Web` (`useRoundLiveStream.ts`, `RoundOverviewView.vue`, `Scorecard.vue`), `build/Dockerfiles/Caddyfile`. Zero DB migrations or new NuGet/npm packages.
- **Key Features:**
  - Always defaults to **Spreadsheet** view with a manual segmented toggle (`Spreadsheet` | `Hole-by-Hole`) sharing reactive `localScores` / `dirtyScores`.
  - Responsive phone (`1-column`, scrollable `1–18` strip) and tablet (`2-column` `row-cols-md-2` team grid, wrapped `Front 9 / Back 9` pills, `>= 44x44px` touch targets).
  - **`My Team` vs. `All Teams`** toggle for playing participants (`currentUser.profile?.id`); `Save & Next Hole` flow; empty-cell steppers initialize to `4` (or hole par once `008` lands); CTH hole badge.
  - **Real-time SSE (`GET /api/rounds/{RoundId}/stream`):** `.NET 10` `TypedResults.ServerSentEvents` over bounded per-subscriber `System.Threading.Channels` (`Capacity = 32`, `DropOldest`), `25s` keepalive, Caddy `flush_interval -1`. Authenticated via `fetch()` + `ReadableStream` (not native `EventSource`), visibility-aware pause/resume, exponential backoff + silent catch-up resync, and **non-destructive cell-level merge** that never overwrites local `dirtyScores`.

### `007` — Live Skins Preview & Carryover Tracker
- **Scope:** `TeeTimeTally.Web` (`src/lib/skins.ts`, `Scorecard.vue`, `RoundOverviewView.vue`) + unit tests. Zero additional backend/DB changes beyond `006`'s SSE stream.
- **Key Features:**
  - Pure `calculateLiveSkins()` matching `CompleteRoundEndpoint.cs` / `RoundPayoutCalculator.cs` carryover math reactively against `localScores`.
  - Highlights outright skin winners in Masters Gold before finalization, marks tied holes with a push indicator, and renders a Live Skins Status strip (wins, holes won, active carryover / next-hole pot).
  - **Multi-device SSE synergy (with `006`):** Shows pending hole progress (`scoredTeamsCount / totalTeamsCount`, e.g., `2/4 in`) rather than prematurely flagging incomplete holes as tied; resolves immediately when another cart commits via SSE; transitions cleanly to backend persisted flags on `round_finalized`.

### `008` — Course Par, Editing & Course Analytics
- **Scope:** Flyway migration (`hole_pars SMALLINT[18]`, `course_par SMALLINT`, `location TEXT` on `courses`), `PUT /api/courses/{id}` (`AdminOnly`), `CreateCourseEndpoint`, `GetCourseByIdEndpoint`, `SearchCoursesEndpoint`, `GetRoundByIdEndpoint`, `ReportService`, `CreateCourseView.vue`, `CourseOverviewView.vue`, `Scorecard.vue`, `GroupYearEndReport.vue`.
- **Key Features:** Fast 1-tap `3 | 4 | 5` per-hole par selector, smart CTH dropdown highlighting `★ Par 3`, `PAR` scorecard row with live `Thru N (+/-)` and eagle/birdie/bogey markers, inline Admin editing, and Course Record / scoring average analytics.

### `010` — Personal Lifetime & Yearly Stats + Individual vs. Partner Analytics
- **Scope:** `GET /api/golfers/me/stats`, `GolferStatsBuilder.cs` (pure), `ProfileView.vue`. Zero schema migrations (100% backward-compatible with existing rounds).
- **Key Features:** Lifetime & year-by-year stats, group filter, `StrokesVsFieldPerRound`, Partner Lift / WOWY (`PartnerAvgWithoutYou`, `SynergyLift`), L2-regularized Ridge individual scramble rating, CTH win rate, Front 9 vs. Back 9 split, and Personal Best rounds.

### `011` — Admin Account Management: Edit Profiles & Merge Duplicate Golfers
- **Scope:** `PUT /api/admin/golfers/{Id:guid}`, `POST /api/admin/golfers/{SourceId:guid}/merge` (`AdminOnly`), `AdminDashboardView.vue`. Zero schema migrations.
- **Key Features:** Edit `fullName` for any active golfer and `email` for unlinked golfers only (`auth0_user_id IS NULL` — locked for linked accounts). Atomic transactional merge of an **unlinked** source into an unlinked or linked target (locked golfers cannot be merge sources; row-locked `FOR UPDATE`; `409 Conflict` on same-round collisions; preserves `is_scorer`; hard-deletes source after transferring all FKs).

### `013` — `.NET 11` / C# 15 Union Types & `using` Expressions
- **Scope:** `TeeTimeTally.API`, `TeeTimeTally.Tests`, `build/Dockerfiles/API.Dockerfile`, `.github/workflows/build.yml`.
- **Key Features:** Decision between `.NET 11` (STS) vs. `.NET 12` (LTS); refactor `FinancialValidationService`, `RoundPayoutCalculator`, and high-churn endpoints to closed C# 15 `union` outcomes; consolidate repeated `OpenConnectionAsync` / `BeginTransactionAsync` boilerplate.

### `017` — Scramble Handicaps, Net Scoring & Push-Down Payouts
- **Scope:** Flyway migration (`scoring_mode`, `handicap_allowance_pct`, `underpowered_team_bonus_strokes`, `underpowered_threshold_strokes`, `round_teams` snapshots), `ScrambleHandicapCalculator.cs`, `GET /api/groups/{GroupId:guid}/handicaps`, `RoundPayoutCalculator.cs`, `FinancialValidationService.cs`, `CreateRoundView.vue`, `Scorecard.vue`, `PayoutSummary.vue`, `GroupYearEndReport.vue`.
- **Paired With:** `022` (provides `courses.hole_handicaps`, `course_rating`, `slope_rating` for `PerHoleAndOverall` Net Skins) and multi-place splits / rollover inclusion.
- **Key Features:** Joint Round-Fixed-Effects Ridge regression with adaptive L2 shrinkage and trio offset (`-4.4` to `-6.1` strokes), selectable `Gross` / `WeightedOverall` (optional `+1` underpowered boost) / `PerHoleAndOverall` (Net Skins), multi-place tie-splitting, optional closing rollover inclusion in Overall pool.

### `022` — Admin Course Data Import & External Golf Course API Integration
- **Scope:** Flyway migration (extends `008` with `hole_handicaps`, `hole_yardages`, `hole_count`, `default_tee_name`, `course_rating`, `slope_rating`, `total_yardage`, `city`/`state`/`country`, `latitude`/`longitude`, `external_provider`, `external_course_id`, `tees_json`, `last_synced_at`), `ICourseDataProvider` (`GolfCourseAPIProvider` primary, `OpenGolfApiProvider` keyless fallback, `24h` `IMemoryCache`), Admin import/search endpoints, `AdminDashboardView.vue` **Courses & Data Import** tab + `CourseImportModal.vue`.
- **Key Features:** Server-side API key isolation (`CourseData__ApiKey`), native **9-hole course `9×2` looping** (e.g., Maple Hills Country Club), full editable preview before save, enrich existing course in place without breaking historical `rounds` FKs.
