# Proposal 05 — Personal Lifetime & Yearly Stats + Individual vs. Partner Scramble Analytics

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.API` (`GET /api/golfers/me/stats`, `GolferStatsBuilder`, `YearEndReportBuilder`), `TeeTimeTally.Web` (`ProfileView.vue`, `GroupYearEndReport.vue`)  
> **Backward Compatibility:** **100% backward-compatible with every existing historical round in Postgres.** All core individual metrics are derived mathematically from the existing `rounds`, `round_teams`, `round_participants`, `round_scores`, and `round_payout_summary` tables without requiring any new user input or breaking schema changes.

---

## 1. What Data We Already Have Today (and Why It's a Goldmine)

Even though TeeTimeTally scores **team scrambles** (2-person or 3-person teams), every historical finalized round in PostgreSQL already records five interlocking pieces of data:

1. **Rotating Pairings Graph (`round_participants`):** Who was on your team in Round $r$, and who was on every *other* team in Round $r$.
2. **Same-Day Field Conditions (`round_scores` across all teams in Round $r$):** How every team scored on the exact same course, weather, wind, and pin positions on that day.
3. **Your Partners' Rounds *Without* You:** How each of your teammates scored across all the other weeks when they were paired with someone else.
4. **All 18 Hole-by-Hole Scores & Skin Wins (`round_scores.hole_number`, `score`, `is_skin_winner`, `skin_value_won`):** Front 9 vs. Back 9 splits, hole-level birdie/skin frequency, and carryover sweeps.
5. **Closest to the Hole (`rounds.cth_winner_golfer_id`):** The one **100% purely individual shot** recorded in every round.

Because pairings rotate from week to week, we can separate **how good *you* are** from **how good your partners were** using standard sports-analytics techniques (the same family of models used for NBA/NHL Adjusted Plus-Minus and doubles ratings)—with **zero extra data entry required on the golf course**.

---

## 2. Five Backward-Compatible Individual Metrics (Separating *You* from *Your Partners*)

### 2.1 Field-Adjusted Strokes Gained (`Strokes vs. Field` / Round)
* **Why raw scoring average lies:** Shooting `68` on a windy day where the rest of the group averages `72` (`-4.0 vs. field`) is far more impressive than shooting `67` on a calm day where the group averages `65` (`+2.0 vs. field`).
* **Team-Size Adjustment (2-Man vs. 3-Man Scramble):** A 3-person team has an inherent ~1.5–2.0 stroke advantage over a 2-person team.
* **Formula (100% from existing data):**
  For each round $r$ where your team $t$ played against other teams in the same round:
  $$\text{Strokes vs. Field}_r = \text{Score}_{r,t} - \text{Avg}\big(\{\text{Score}_{r, u} \mid u \neq t\}\big)$$
  *(Negative is better: **`-2.1 vs. Field`** means your teams beat the rest of the group on the same day by an average of 2.1 strokes per round.)*

### 2.2 Partner Lift / "WOWY" (With Or Without You — `Partner Delta`)
* **The Question:** *"Did I get carried by a ringer, or do my partners shoot better when they play with me?"*
* **How it works (100% from existing data):**
  For each partner $P$ you have teamed with:
  1. Compute $P$'s **Baseline Score** ($\text{Baseline}_P$) across all rounds in that group where $P$ played **without** you.
  2. Compare the scores you and $P$ shot **together** against $\text{Baseline}_P$:
     $$\text{Partner Lift}_P = \text{Avg}\big(\text{Score}(\text{You} + P)\big) - \text{Baseline}_P$$
  3. Weight across all your rounds with partners who have at least 2 rounds without you:
     * **`-1.8 Partner Lift`** means **your partners shoot 1.8 strokes better than their usual average when paired with you**!
     * On the **Partner Chemistry** table, we can show for every partner:
       * `Avg Together: 66.5` · `Partner's Avg Without You: 68.4` · **`Synergy / Lift: -1.9 strokes`**

### 2.3 Individual Adjusted Scramble Rating ("True Individual Contribution")
* **The Question:** *"What if I got lucky and drew the best player in the group 4 times this year?"*
* **How it works:**
  Every team round score is modeled as:
  $$\text{Score}_{r,t} = \text{RoundParOrFieldMean}_r + \frac{1}{|t|}\sum_{i \in t} \theta_i + \epsilon_{r,t}$$
  where $\theta_i$ is Golfer $i$'s individual stroke contribution relative to an average group member.
* Using L2-regularized Ridge Regression (a self-contained ~35-line solver in `GolferStatsBuilder.cs` with Bayesian shrinkage for players with few rounds), the math simultaneously solves for every golfer's $\theta_i$—**mathematically stripping out both the strength of the partners you drew and the difficulty of the days you played**.

### 2.4 Individual Clutch & Hole-Level Profile (From Existing `round_scores`)
From the 18 hole rows already stored per round:
1. **CTH Win Rate (Pure Solo Skill):** `CTH Wins / Rounds Played` (e.g., `5 CTH in 38 rounds = 13.2%`, vs. an expected `~8–10%` in a 10–12 player field).
2. **Front 9 vs. Back 9 Closing Split:** `Avg Front 9 (34.6)` vs. `Avg Back 9 (33.7)` (`-0.9 Back-9 Closer`).
3. **Skin Sniper Rate (Skins Won per 18 Holes & Carryover Conversion):** Measures how often your team posts the *lone* low score on a hole (especially on holes with active carryover pots $\ge 2\times$).
4. **Consistency (Score Standard Deviation / IQR):** Distinguishes a steady `67–69` player from a volatile `62 / 75` player.

### 2.5 Optional Future Micro-Input (100% Optional & Backward-Compatible)
If a group *ever* wants to record one extra individual data point during live scoring without slowing down the round:
* **Optional "Clutch Skin Hero" Tap (`round_scores.skin_hero_golfer_id UUID NULL`):**
  * Only on the ~3–6 holes per round where a team wins an outright skin, allow an optional 1-tap pill (`Alice` | `Bob` | `Team`) to credit who drained the winning putt or stuck the approach.
  * Because the column is **nullable (`NULL` by default)**, all existing rounds and any round where the scorer ignores it continue to work identically.

---

## 3. User Experience & Wireframe (`ProfileView.vue`)

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ 🏌️ Career & Season Stats                [ Group: All My Groups ▼ ]         │
│                                         [ Lifetime | 2025 | 2024 ]         │
├────────────────────────────────────────────────────────────────────────────┤
│  Rounds Played        Wins & CTH           Total Winnings     Scoring Avg  │
│       38              9 Wins · 5 CTH          $542.50            68.35     │
│   23.7% win rate      13.2% CTH rate       $14.28 / round     Median: 68.0 │
│                                                                            │
│  ┌─ Individual Scramble Impact (Adjusted for Partners & Field) ─────────┐  │
│  │  Strokes vs. Field      Partner Lift (WOWY)     Front 9 / Back 9     │  │
│  │    -1.95 / round          -1.60 strokes          34.5 Out / 33.8 In  │  │
│  │  Beats field 74% of rds  Partners play 1.6 better   -0.7 Back-9 Closer│  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ 🏆 PERSONAL BEST ROUND                                               │  │
│  │ 61   with Cara  ·  Augusta National  ·  Jun 1, 2024  ·  View Card →  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│  Year-by-Year Breakdown                                                    │
│  Year │ Rds │ Wins │ CTH │   Skins │ Total Won │ Won/Rd │  Avg │ vs Field  │
│  ─────┼─────┼──────┼─────┼─────────┼───────────┼────────┼──────┼────────── │
│  2025 │  16 │    4 │   2 │  $88.50 │   $240.00 │ $15.00 │ 67.8 │    -2.10  │
│  2024 │  22 │    5 │   3 │ $112.00 │   $302.50 │ $13.75 │ 68.7 │    -1.84  │
│  ─────┼─────┼──────┼─────┼─────────┼───────────┼────────┼──────┼────────── │
│  All  │  38 │    9 │   5 │ $200.50 │   $542.50 │ $14.28 │ 68.4 │    -1.95  │
│                                                                            │
│  Partner Chemistry & WOWY (With Or Without You)                            │
│  Partner │ Together │ Wins │ Avg Together │ Partner w/o You │ Synergy Lift │
│  ────────┼──────────┼──────┼──────────────┼─────────────────┼───────────── │
│  Cara    │  12 rds  │    4 │        66.80 │           68.50 │   -1.70 🔥   │
│  Bob     │   9 rds  │    2 │        68.50 │           69.90 │   -1.40      │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Backend (`TeeTimeTally.API`) Design

### 4.1 New Endpoint: `GET /api/golfers/me/stats`
* **Location:** `TeeTimeTally.API/Endpoints/Golfer/Me/GetMyStatsEndpoint.cs`
* **Auth:** `[Authorize]`, uses `ICurrentGolferService.GetOrSyncCurrentGolferAsync(ct)`.
* **Optional Query Parameter:** `?groupId=<guid>` to scope all calculations (including field averages and partner baselines) to a single group or across all groups the golfer has played in.

### 4.2 Response DTOs (`TeeTimeTally.API/Models/Reports/GolferProfileStatsDtos.cs`)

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
    int? BestScore,
    decimal? AvgFrontNine,
    decimal? AvgBackNine,
    decimal? StrokesVsFieldPerRound,  // Negative = beats same-day field average
    decimal? PartnerLiftStrokes       // Negative = partners shoot lower with you than without you
);

public record GolferBestRoundDto(
    Guid RoundId,
    DateTime RoundDate,
    Guid GroupId,
    string GroupName,
    string CourseName,
    int Score,
    decimal? ScoreVsField,
    List<TeamMemberDto> Partners
);

public record GolferPartnerStatsDto(
    Guid PartnerGolferId,
    string PartnerFullName,
    int RoundsTogether,
    int WinsTogether,
    decimal? AvgScoreTogether,
    int? BestScoreTogether,
    decimal? PartnerAvgWithoutYou,    // null if partner has 0 rounds without you
    decimal? SynergyLift              // AvgScoreTogether - PartnerAvgWithoutYou (negative = better together)
);

public record GolferGroupFilterOptionDto(
    Guid GroupId,
    string GroupName,
    int RoundsPlayed
);

public record GolferProfileStatsResponse(
    Guid GolferId,
    GolferSeasonStatsDto Lifetime,
    List<GolferSeasonStatsDto> Seasons,
    List<GolferBestRoundDto> BestRounds,
    List<GolferPartnerStatsDto> TopPartners,
    List<GolferGroupFilterOptionDto> GroupsPlayed
);
```

### 4.3 SQL & Pure Builder (`GolferStatsBuilder.cs`)
1. Query all finalized rounds in the groups where the current golfer has participated (fetching team scores, Front 9 / Back 9 sums, participants per team, and the golfer's payouts rounded with `ROUND(..., 2)::numeric(12, 2)`).
2. Because we load all team scores in those rounds, `GolferStatsBuilder` has everything it needs in memory to compute:
   * Same-day **Field Average** for every round the golfer played.
   * Every partner's **Baseline Average in rounds played without the current golfer** (`PartnerAvgWithoutYou` and `SynergyLift`).
   * Front 9 vs. Back 9 splits, Personal Best rounds (with tie support), and year-by-year breakdowns.

---

## 5. Acceptance Criteria
- [ ] Requires **zero schema migrations** and works out-of-the-box on 100% of existing production rounds.
- [ ] `GET /api/golfers/me/stats` returns `Lifetime`, `Seasons` (year-by-year), `BestRounds`, `TopPartners` (with `PartnerAvgWithoutYou` and `SynergyLift`), and `GroupsPlayed`.
- [ ] `StrokesVsFieldPerRound` compares the golfer's team score against the other teams in the exact same round.
- [ ] `PartnerLiftStrokes` (WOWY) compares each partner's average score *with* the golfer against that same partner's average score *without* the golfer.
- [ ] `ProfileView.vue` renders the Career & Season Stats dashboard, Individual Scramble Impact strip, Year-by-Year table, and Partner Chemistry WOWY table.
- [ ] xUnit tests in `TeeTimeTally.Tests/GolferStatsBuilderTests.cs` verify `StrokesVsFieldPerRound`, `PartnerAvgWithoutYou`, `SynergyLift`, Front/Back 9 splits, and edge cases (e.g., a partner who has only ever played with you).
