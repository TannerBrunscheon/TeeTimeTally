# Proposal 05 — Personal Lifetime & Yearly Stats in Golfer Profile

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.API` (`GET /api/golfers/me/stats`, `GolferStatsService` / `GolferStatsBuilder`), `TeeTimeTally.Web` (`ProfileView.vue`, `src/api/golfers.ts`)  
> **Backend Impact:** Zero database schema changes required; queries existing finalized rounds (`rounds`, `round_participants`, `round_teams`, `round_scores`, `round_payout_summary`).

---

## 1. Problem & Goal

Today, [ProfileView.vue](../../TeeTimeTally.Web/src/views/ProfileView.vue) only displays a small account form (`Full Name`, `Email`, `Role`, `Joined`), and year-end statistics are siloed by individual group and individual year (`/groups/:groupId/reports/year/:year`).
* A golfer has no single place to see their **lifetime career totals** (total rounds played, career winnings, career skins, career wins, career CTHs, personal best round) across all of their groups.
* A golfer cannot easily compare their **year-over-year progression** (`2024` vs. `2025` vs. `Lifetime`) in one table.

By adding a **Career & Season Statistics** section to `ProfileView.vue` (powered by a single `GET /api/golfers/me/stats` endpoint), `/profile` becomes a personal clubhouse trophy room.

---

## 2. User Experience & Wireframe (`ProfileView.vue`)

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ 🏌️ Career & Season Stats                [ Group: All My Groups ▼ ]         │
│                                         [ Lifetime | 2025 | 2024 ]         │
├────────────────────────────────────────────────────────────────────────────┤
│  Rounds Played        Wins & CTH           Total Winnings     Scoring Avg  │
│       38              9 Wins · 5 CTH          $542.50            68.35     │
│   23.7% win rate      13.2% CTH rate       $14.28 / round     Median: 68.0 │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ 🏆 PERSONAL BEST ROUND                                               │  │
│  │ 61   with Cara  ·  Augusta National  ·  Jun 1, 2024  ·  View Card →  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  Year-by-Year Breakdown                                                    │
│  Year │ Rounds │ Wins │ CTH │   Skins │ Total Won │  Won / Rd │ Avg │ Best │
│  ─────┼────────┼──────┼─────┼─────────┼───────────┼───────────┼─────┼───── │
│  2025 │     16 │    4 │   2 │  $88.50 │   $240.00 │    $15.00 │67.8 │   61 │
│  2024 │     22 │    5 │   3 │ $112.00 │   $302.50 │    $13.75 │68.7 │   63 │
│  ─────┼────────┼──────┼─────┼─────────┼───────────┼───────────┼─────┼───── │
│  All  │     38 │    9 │   5 │ $200.50 │   $542.50 │    $14.28 │68.4 │   61 │
│                                                                            │
│  Partner Chemistry (Top Teammates)                                         │
│  • Cara — 12 rounds together · 4 wins · 66.8 avg · 61 best                 │
│  • Bob  —  9 rounds together · 2 wins · 68.5 avg · 65 best                 │
└────────────────────────────────────────────────────────────────────────────┘
```

### Key UX Details
1. **Interactive Period & Group Filters (Zero Extra Network Calls):**
   * The endpoint returns the full dataset for all finalized rounds the golfer has participated in (or pre-aggregated per `(group, year)` + overall), so switching between **`Lifetime`**, **`2025`**, **`2024`**, or filtering by **`All My Groups`** vs. a single group (`Weekend Warriors`) happens instantaneously in the browser.
2. **Personal Best Trophy Banner:**
   * Uses the same Masters Gold `.trophy-card` styling as the Year-End Report, showing the golfer's lowest round score in the selected period (`Lifetime` or specific `Year`), their partner(s) on that team, the course, date, and a direct link to the round scorecard.
3. **Year-by-Year Career Table:**
   * Lists every season the golfer has played in descending year order (`2025`, `2024`, ...) with a bold **`Lifetime` summary row** in `<tfoot>`.
4. **Partner Chemistry Card:**
   * Lists the golfer's top teammates ranked by rounds played together (showing rounds together, wins together, average score together, and best round together).

---

## 3. Backend (`TeeTimeTally.API`) Design

### 3.1 New Endpoint: `GET /api/golfers/me/stats`
* **Location:** `TeeTimeTally.API/Endpoints/Golfer/Me/GetMyStatsEndpoint.cs`
* **Auth:** `[Authorize]`, uses `ICurrentGolferService.GetOrSyncCurrentGolferAsync(ct)`.
* **Optional Query Parameter:** `?groupId=<guid>` (or returns `AvailableGroups` + per-round/per-year stats so the frontend can filter by group client-side without extra round-trips).

### 3.2 Response DTOs (`TeeTimeTally.API/Models/Reports/GolferProfileStatsDtos.cs`)

```csharp
namespace TeeTimeTally.API.Models.Reports;

public record GolferSeasonStatsDto(
    int? Year,                    // null represents "Lifetime" aggregate
    int RoundsPlayed,
    int Wins,
    int ClosestToHoleCount,
    decimal SkinsWinnings,
    decimal TotalWinnings,
    decimal WinningsPerRound,
    decimal? AvgScorePerRound,
    decimal? MedianScorePerRound,
    int? BestScore
);

public record GolferBestRoundDto(
    Guid RoundId,
    DateTime RoundDate,
    Guid GroupId,
    string GroupName,
    string CourseName,
    int Score,
    List<TeamMemberDto> Partners  // Teammates on that round (excluding the current golfer)
);

public record GolferPartnerStatsDto(
    Guid PartnerGolferId,
    string PartnerFullName,
    int RoundsTogether,
    int WinsTogether,
    decimal? AvgScoreTogether,
    int? BestScoreTogether
);

public record GolferGroupFilterOptionDto(
    Guid GroupId,
    string GroupName,
    int RoundsPlayed
);

public record GolferProfileStatsResponse(
    Guid GolferId,
    GolferSeasonStatsDto Lifetime,
    List<GolferSeasonStatsDto> Seasons,          // Ordered by Year DESC
    List<GolferBestRoundDto> BestRounds,         // Lowest score(s) across all time (supports ties)
    List<GolferPartnerStatsDto> TopPartners,     // Top 5 teammates by RoundsTogether DESC
    List<GolferGroupFilterOptionDto> GroupsPlayed
);
```

### 3.3 SQL & Pure Builder (`GolferStatsBuilder.cs`)
Following the same pattern as `ReportService` + `YearEndReportBuilder`:
1. Fetch all finalized rounds where `rp.golfer_id = @CurrentGolferId` (joining `rounds`, `groups`, `courses`, `round_teams`, `round_scores` sum, `round_payout_summary` with `ROUND(..., 2)::numeric(12, 2)`, and teammate names from `round_participants`).
2. Pass the strongly typed rows to a pure, database-free `GolferStatsBuilder.Build(golferId, rows)` class so every calculation (Lifetime totals, per-year breakdown, tie-aware Personal Best rounds, and Partner Chemistry) is 100% unit-tested in `TeeTimeTally.Tests`.

---

## 4. Acceptance Criteria
- [ ] `GET /api/golfers/me/stats` returns `Lifetime`, `Seasons` (year-by-year), `BestRounds` (with partners and round links), `TopPartners`, and `GroupsPlayed`.
- [ ] Optional `?groupId=<guid>` query parameter filters the entire stats payload to a single group.
- [ ] `ProfileView.vue` renders the Career & Season Stats section below (or beside) the account details card, with instant period (`Lifetime` / `Year`) and group filtering.
- [ ] `ROUND(..., 2)::numeric(12, 2)` is used on JSONB `SkinsWinnings` sums so 3-player team splits never overflow `.NET decimal`.
- [ ] xUnit tests in `TeeTimeTally.Tests/GolferStatsBuilderTests.cs` verify multi-year, multi-group aggregation, personal best ties, and partner chemistry stats.
