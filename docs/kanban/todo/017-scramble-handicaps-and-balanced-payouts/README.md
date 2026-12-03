# Proposal 07 — Scramble Handicaps, Net Scoring & Push-Down Payouts

> **Status:** Proposed  
> **Depends On / Paired With:** Card `022` (Admin Course Data Import — provides `courses.hole_handicaps`, `course_rating`, `slope_rating` for Per-Hole Handicap / Net Skins) and Card `020` (Optional CTH/Skins & Multi-Place Payouts)  
> **Scope:** `TeeTimeTally.Database` (Flyway migration), `TeeTimeTally.API` (`Services/ScrambleHandicapCalculator.cs`, `Services/RoundPayoutCalculator.cs`, `Services/FinancialValidationService.cs`, `Endpoints/Groups/*`, `Endpoints/Rounds/*`), `TeeTimeTally.Web` (`CreateRoundView.vue`, `GroupDetailView.vue`, `Scorecard.vue`, `PayoutSummary.vue`, `GroupYearEndReport.vue`)  
> **Synergy:** Builds on `008` (per-hole pars), `010` (profile lifetime/yearly stats), `011` (admin merge for duplicate golfer IDs), `019` (flexible team sizes), `020` (multi-place splits & rollover inclusion), and `022` (imported course hole stroke indexes `1..18`).  
> **Goal:** Keep random/blind team draws intact while eliminating the strong correlation between raw scoring average and money won. Deriving **Scramble Handicaps** from existing round history lets groups choose between **Weighted Overall Handicap** (with an optional underpowered-team `+1` / progressive boost — zero mid-round screen checking required) and **Per-Hole Handicap / Net Skins** (powered by Card `022`'s imported hole stroke indexes `1..18`)—so higher-handicap golfers who have a good day are rewarded.

---

## 1. Empirical Motivation (From Production Data: 55 Rounds, $3,522 Pot)

Analysis of the Readlyn Crew's 55 finalized rounds (287 team scorecards, 31 unique golfers / 32 IDs, `$6.00` buy-in) reveals **why** money concentrates at the top today:

1. **83.4% of Paid Winnings Come from Gross Scoring:**
   * **Skins Paid:** `$2,321.13` (**65.9%** of pot, **72.5%** of all money paid out) — 100% Gross.
   * **Overall Winner Paid:** `$348.48` (**9.9%** of pot, **10.9%** of paid out) — 100% Gross (`$4`–`$10` per round total).
   * **Closest to the Hole (CTH):** `$532.00` (**15.1%** of pot, **16.6%** of paid out) — the only solo-skill prize today.
   * **Unclaimed Closing Skin Rollover:** `$320.39` (**9.1%** of pot, `~$5.83/round`) — subtracted from the Overall pool in [RoundPayoutCalculator.cs](../../../../TeeTimeTally.API/Services/RoundPayoutCalculator.cs#L118) and never paid out in-round.
2. **Extreme Concentration at the Top:**
   * Across the 18 regulars (`>= 10` rounds), `avg_score` correlates with `winnings / round` at **$r = -0.812$** (and non-CTH `winnings / round` correlates with individual rating at **$r = -0.642$**).
   * Only **3 of 18 regulars** are net positive; the **Top 3 earners** collect **35.9%** of all money and the **Top 5** collect **52.5%**.
3. **Why Changing Overall Winner Alone Is Not Enough:**
   * Flipping only the current `$4`–`$10` Overall Winner to Net only shifts `$348.48` across 55 rounds (`Gini 0.233 -> 0.195`).
   * Rebalancing the pot (e.g., **25% Gross Skins + CTH + Net Top-3 `50/30/20` at 110% Handicap**, including unclaimed closing rollovers in the Net pool) cuts the Gini coefficient **3.5x** (`0.233 -> 0.067`), drops non-CTH skill correlation from **`-0.642` to `-0.175`**, and increases bottom-9 regulars' earnings from **`$3.94/rd` to `$5.55/rd`**.
4. **Lopsided Random Draws & 3-Person Teams Skew Gross Outcomes:**
   * Even controlling for player skill and day difficulty, a 3-person scramble team scores **`~4.4` to `6.1` strokes lower** than a 2-person team (winning **61.5%** of rounds they appear in vs. **17.2%** for pairs).
   * Pure random draws produced a **`7.16`-stroke average** (`17.16`-stroke max) pre-round expected gap between the strongest and weakest teams in the same round. Applying the **Team Handicap Offset** reduces that expected pre-round gap to **`0.64` strokes average (`< 1` stroke max)** *without changing how teams are drawn*.

---

## 2. Why Joint Round-Fixed-Effects Ridge Beats Raw Average (and Hole Counts)

* **Birdies / Pars / Bogeys (`008` Dependency):** `courses` currently stores only `name` and `cth_hole_number` ([V1__init.sql](../../../../TeeTimeTally.Database/migrations/V1__init.sql#L51-L60)), and `round_scores` stores **team** hole scores. Once Card `008` adds `hole_pars SMALLINT[18]`, TeeTimeTally can report **team birdies, pars, and bogeys** per golfer—but those still reflect partner strength unless adjusted.
* **The Day Effect & Partner Separation:** One-way ANOVA shows **32.8% of total score variance is between-day** (`F = 2.10`). Using **Joint Round-Fixed-Effects Ridge Regression** on historical team totals predicts out-of-sample 2026 scores **$2\times$ better** in variance explained than raw scoring average ($r = 0.500$ vs. $r = 0.344$).
* **Volatility (`Std Dev`) Matters:** Players with identical averages (e.g., `73.24`) differ sharply in spread (`5.32` vs. `4.20`), driving scramble wins and skins. Tracking `StdDev` alongside `ScrambleHandicap` unlocks "Best Round vs. Expectation" (`Z-score`) insights.

---

## 3. Scramble Handicap Algorithm (`ScrambleHandicapCalculator.cs`)

Create a pure, I/O-free service `TeeTimeTally.API/Services/ScrambleHandicapCalculator.cs` operating on finalized rounds in a group (excluding soft-deleted rows; best paired with Card `011` account merging so duplicate IDs like `Barry Wittenburg` are unified first):

### 3.1 Model Specification
For each finalized team scorecard $(r, t)$ with team score $y_{r,t}$, team members $M_{r,t}$, and team size $|M_{r,t}| \in \{2, 3\}$:

$$y_{r,t} = \text{Day}_r + \frac{1}{|M_{r,t}|}\sum_{i \in M_{r,t}} \theta_i + \beta_{\text{trio}}\,\mathbb{I}(|M_{r,t}| = 3) + \epsilon_{r,t}$$

Solve $(X^\top X + \Lambda)\beta = X^\top y$ via Cholesky / Gaussian elimination (typically $N_{\text{golfers}} \le 40$, $N_{\text{rounds}} \le 100$ — solves in `< 1 ms` in pure C# with zero external native dependencies):
* **Adaptive L2 Ridge Penalty ($\lambda_i$):** Apply lighter shrinkage ($\lambda = 0.25$) for established regulars ($\ge 10$ rounds) so high-handicap ratings aren't compressed toward zero, and stronger Bayesian shrinkage ($\lambda = 2.0$) for guest/low-sample golfers (`< 5` rounds) so they are pulled toward the **group average** (`~+6` on the anchored `0–15` scale) and 1 hot round cannot skew their handicap. Provide an optional `ManualHandicapOverride` at round setup for known ringers or beginners.
* **Trio Offset ($\beta_{\text{trio}}$):** Estimated jointly (with fallback `-5.0` if `< 3` historical 3-person teams exist in the group).
* **Recency Weighting (Optional V2):** Exponential decay weight $w_r = 0.5^{\text{age\_days}/365}$ or rolling last-30 group rounds so handicaps track current form.

### 3.2 Anchored Golfer & Team Handicaps (Two Selectable Modes)
1. Anchor **Scratch = `0`** at the minimum established rating $\theta_{\min}$ in the group (for regulars with $\ge 5$ rounds):
   $$\text{Handicap}_i = \max\big(0,\; \theta_i - \theta_{\min}\big)$$
2. Apply optional group `HandicapAllowancePct` (e.g. `100%` for neutral parity, `110%` for progressive boost) **plus** an optional **`UnderpoweredTeamBonusStrokes`** (`+1` stroke when a team's raw average handicap exceeds a configurable threshold above the field mean, e.g., `>= +3.0` strokes worse than the round's average team):
   $$\text{TeamHandicap}_t = \text{Round}\!\left(\frac{\text{AllowancePct}}{100} \cdot \left(\frac{1}{|M_t|}\sum_{i \in M_t} \text{Handicap}_i + \mathbb{I}(|M_t| = 3)\,\beta_{\text{trio}}\right)\right) + \text{UnderpoweredBonus}_t$$
   *(Floored at `0` unless negative trio adjustments are explicitly enabled.)*
3. **Two Group-Selectable Application Modes (`scoring_mode`):**
   * **Mode A — `WeightedOverall` (Zero Mid-Round Screen Checking):** Applies `TeamHandicap` solely to the 18-hole total (`NetScore = GrossScore - TeamHandicap`) for Net Leaderboard payouts (`1st / 2nd / 3rd`) while Skins stay Gross (or disabled). Players never have to check their phone/screen on every tee box to know which holes get a stroke!
   * **Mode B — `PerHoleAndOverall` (Per-Hole Handicap / Net Skins via Card `022`):** In addition to Net Overall, uses `courses.hole_handicaps[1..18]` imported by Card `022` to allocate stroke pops onto the hardest holes (`•` pip indicator on `Scorecard.vue` and Hole-by-Hole view `006`) so underpowered teams compete hole-by-hole for **Net Skins** too.

---

## 4. Database Schema Design (Builds on Cards `020` & `022`)

All new columns have defaults matching existing behavior—**100% backward-compatible** with every existing group and finalized round. (`courses.hole_handicaps` is provided by Card `022`, and `overall_payout_splits` / `include_unclaimed_rollover_in_overall` are shared with Card `020`.)

```sql
-- 1. Extend group_financial_configurations (versioned immutable configs)
ALTER TABLE group_financial_configurations
    ADD COLUMN IF NOT EXISTS scoring_mode TEXT NOT NULL DEFAULT 'Gross'
        CHECK (scoring_mode IN ('Gross', 'WeightedOverall', 'PerHoleAndOverall')),
    ADD COLUMN IF NOT EXISTS handicap_allowance_pct SMALLINT NOT NULL DEFAULT 100
        CHECK (handicap_allowance_pct BETWEEN 0 AND 150),
    ADD COLUMN IF NOT EXISTS underpowered_team_bonus_strokes SMALLINT NOT NULL DEFAULT 0
        CHECK (underpowered_team_bonus_strokes BETWEEN 0 AND 3),
    ADD COLUMN IF NOT EXISTS underpowered_threshold_strokes DECIMAL(4, 1) NOT NULL DEFAULT 3.0;

-- 2. Snapshot team handicap & net score on round_teams at StartRound / CompleteRound
ALTER TABLE round_teams
    ADD COLUMN IF NOT EXISTS calculated_handicap SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS underpowered_bonus_applied SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS manual_handicap_override SMALLINT,
    ADD COLUMN IF NOT EXISTS net_score SMALLINT;
```

* **Historical Immutability:** Saving `calculated_handicap` (and optional `manual_handicap_override`) on `round_teams` guarantees that future rounds never retroactively alter past finalized `net_score` or `round_payout_summary` rows.

---

## 5. Backend (`TeeTimeTally.API`) Changes

### 5.1 New Endpoint: `GET /api/groups/{GroupId:guid}/handicaps`
* Returns each group member's `GolferId`, `FullName`, `RoundsPlayed`, `ScrambleHandicap` (anchored `0+`), `RawAvgScore`, `ScoreStdDev`, `RawRatingTheta`, and `IsProvisional` (`RoundsPlayed < 5`), plus the group's estimated `ThreePersonTeamAdjustment`.
* Used by `CreateRoundView.vue` (Step 3/4 badges & Balanced Draw) and `GroupDetailView.vue`.

### 5.2 `StartRoundEndpoint.cs` (Team Handicap Snapshot)
* At round creation, compute each team's `calculated_handicap` using `ScrambleHandicapCalculator` (or accept optional `ManualHandicapOverride` per `TeamDefinitionRequest` if the scorer adjusts for a guest) and persist it onto `round_teams.calculated_handicap`.

### 5.3 `RoundPayoutCalculator.cs` (Multi-Place Net Overall, Rollover Inclusion, Net Skins)
Extend [RoundPayoutCalculator.cs](../../../../TeeTimeTally.API/Services/RoundPayoutCalculator.cs) cleanly while keeping its signature pure and unit-testable:
1. **Overall Pool Rollover Option:**
   * If `includeUnclaimedRolloverInOverall == true`:
     `overallWinnerPayoutPool = totalPot - nominalSkinsWon - actualCthPaidOut`
     *(unclaimed closing skin carryovers flow straight into the Net Leaderboard pool instead of sitting unallocated).*
   * Else: existing behavior (`- unclaimedClosingRollover`).
2. **Multi-Place Payout Splits (`overallPayoutSplits`, e.g. `[0.50m, 0.30m, 0.20m]`):**
   * Rank teams by `NetScore` (when `scoringMode != 'Gross'`) or `GrossScore`.
   * Group tied teams at each rank and split the sum of the occupied position percentages evenly (e.g., a 2-way tie for 1st under `[0.50, 0.30, 0.20]` splits `(0.50 + 0.30) / 2 = 40%` each, and the next team takes `20%` for 3rd).
   * Use `FloorCents` per player and track `RoundingRemainder` so `TotalPaid + UnclaimedRollover + RoundingRemainder == TotalPot` always holds to the cent.
3. **Optional Per-Hole Handicap / Net Skins (`scoringMode == 'PerHoleAndOverall'`):**
   * Requires `courses.hole_handicaps` (`1..18` Stroke Index, auto-imported via Card `022`).
   * Let `baseHcp = min(teamHandicaps)` and `relHcp = team.Handicap - baseHcp`. Team receives `floor(relHcp / 18) + (holeStrokeIndex <= (relHcp % 18) ? 1 : 0)` strokes on hole `h`.
   * `netHoleScore = grossHoleScore - strokesReceivedOnHole`; lowest `netHoleScore` wins (or carries over on ties) identically to existing skins logic.
   * *(Fallback: if `hole_handicaps` is null on the course, automatically fall back to `WeightedOverall` + Gross Skins with a clear validation warning.)*

### 5.4 `FinancialValidationService.cs`
* Validate `overallPayoutSplits`: non-empty, each weight `> 0`, sum equals `1.0000m` (`Math.Abs(sum - 1m) < 0.0001m`).
* Expose preset templates in the UI (still evaluated through NCalc for `roundPlayers = 6..30`):
  * **Classic Gross Skins (Current):** `$6` buy-in, `[roundPlayers] * 0.25` skin, `[roundPlayers] - 1` CTH, `Gross`, `[1.00]`.
  * **Gentle Shift (50% Skins + Weighted Overall Net Top 2):** `$6` buy-in, `[roundPlayers] * 0.125` skin, `[roundPlayers] - 1` CTH, `WeightedOverall`, `100%`, `[0.65, 0.35]`, `includeRollover = true`.
  * **Push Money Down (25% Skins + Weighted Overall Net Top 3 @ 110% or +1 Underpowered Boost):** `$6` buy-in, `[roundPlayers] * 0.0625` skin, `[roundPlayers] - 1` CTH, `WeightedOverall`, `110%` (or `100% + 1` underpowered stroke), `[0.50, 0.30, 0.20]`, `includeRollover = true`.
  * **Full Per-Hole Net Skins + Net Top 3 (Requires Card `022` Stroke Index):** `$6` buy-in, `[roundPlayers] * 0.125` skin, `[roundPlayers] - 1` CTH, `PerHoleAndOverall`, `100%`, `[0.50, 0.30, 0.20]`, `includeRollover = true`.

---

## 6. Frontend (`TeeTimeTally.Web`) Changes

### 6.1 `CreateRoundView.vue` — Handicap Preview & Optional Override
In [CreateRoundView.vue](../../../../TeeTimeTally.Web/src/views/Rounds/CreateRoundView.vue):
* Fetch `GET /api/groups/{groupId}/handicaps` when `selectedGroupId` changes.
* Show compact handicap pills next to golfers in Step 3 (`Sean (0)`, `Rex (+8)`, `Jim (+14)` — with a `(guest/provisional)` indicator when `roundsPlayed < 5`).
* Keep **`Randomize Teams`** as the primary 1-tap workflow: the **Team Handicap Offset** automatically levels lopsided random draws at scoring time. Display each team's live **`Team HCP`** preview (including the 3-person adjustment and an optional manual override input for guests) in Step 4.
* *(Low-priority optional suggestion: an optional "Balanced Draw" helper button could also be added later if a group ever wants tiered pairings, though keeping random draws + Handicap Offset is preferred so teams stay completely blind.)*

### 6.2 `Scorecard.vue` & `PayoutSummary.vue`
* When `scoringMode != 'Gross'`, show `HCP` and `Net` columns alongside `Total` in `Scorecard.vue`, and highlight `1st / 2nd / 3rd Net` badges.
* Update `PayoutSummary.vue` to display multi-place Overall payouts (`1st Net`, `2nd Net`, `3rd Net`) cleanly.

### 6.3 `GroupYearEndReport.vue` (Synergy with `008` & `010`)
* Add columns/toggles for `Scramble HCP`, `Std Dev`, `Net Wins`, and—once `008` (`hole_pars`) lands—**Team Birdies / Pars / Bogeys**.

---

## 7. Acceptance Criteria
- [ ] `ScrambleHandicapCalculator` computes Joint Round-FE Ridge ratings & anchored handicaps matching the Python reference model (`Corr` and rankings verified on Readlyn Crew fixture data).
- [ ] `GET /api/groups/{groupId}/handicaps` returns golfer handicaps, volatility (`StdDev`), and provisional flags.
- [ ] `CreateRoundView.vue` displays player handicap badges, previews each team's `Team HCP` (and optional guest override) while keeping `Randomize Teams`, and relies on the Handicap Offset to level lopsided draws.
- [ ] `RoundPayoutCalculator` supports `NetOverall` multi-place payouts (`[0.50, 0.30, 0.20]`, etc.) with tie-splitting, optional closing rollover inclusion, and optional `NetOverallAndSkins` via course stroke indexes.
- [ ] Flyway `V6` migration defaults all existing groups/rounds to `'Gross'` with zero breaking changes to historical payouts.
- [ ] xUnit tests in `TeeTimeTally.Tests/` cover `ScrambleHandicapCalculatorTests` (2-man vs 3-man trio adjustment, small-sample shrinkage) and `RoundPayoutCalculatorTests` (multi-place ties, rollover inclusion, Net Skins stroke pops, cent-exact pot reconciliation).
