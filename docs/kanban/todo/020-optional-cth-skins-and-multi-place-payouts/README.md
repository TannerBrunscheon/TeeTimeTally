# Proposal 10 — Optional CTH, Optional Skins & Multi-Place Leaderboard Payouts (`Top 3`)

> **Status:** Proposed  
> **Prerequisite For:** Card `021` (League Formats: `Scramble` & `StrokePlay`), Card `017` (Scramble Handicaps & Push-Down Payouts), and Card `018` (Flighted Tournaments)  
> **Scope:** `TeeTimeTally.Database` (Flyway migration), `TeeTimeTally.API` (`Services/FinancialValidationService.cs`, `Services/RoundPayoutCalculator.cs`, `Endpoints/Rounds/CompleteRoundEndpoint.cs`, `Endpoints/Groups/*`), `TeeTimeTally.Web` (`FinancialEditorCard.vue`, `FinalizationControls.vue`, `Scorecard.vue`, `PayoutSummary.vue`)  
> **Goal:** Decouple TeeTimeTally's payout engine from mandatory Skins + mandatory CTH + winner-take-all 1st place. Allow groups to toggle **CTH on/off**, toggle **Skins on/off**, and pay **Top 2 / Top 3 (or custom multi-place splits)**—enabling pure **Scramble with Top 3**, **Stroke Play with Top 3 (no CTH / no Skins)**, and hybrid push-down pots.

---

## 1. Current Hardcoded Assumptions in the Codebase

Today, every round is forced through a single rigid payout mold:
1. **Mandatory CTH Winner ([CompleteRoundEndpoint.cs](../../../../TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs#L84-L88)):**
   * `CompleteRoundRequestValidator` requires `CthWinnerGolferId` to be non-empty and a valid round participant—even if `CthPayoutFormula` evaluates to `0`!
2. **Mandatory Non-Empty Skins & CTH Formulas ([FinancialValidationService.cs](../../../../TeeTimeTally.API/Services/FinancialValidationService.cs#L48-L57)):**
   * Both `SkinValueFormula` and `CthPayoutFormula` are required non-empty strings, and [FinancialEditorCard.vue](../../../../TeeTimeTally.Web/src/views/Groups/GroupDetail/FinancialEditorCard.vue#L35-L36) always shows both inputs.
3. **Single Winner-Take-All Overall Payout ([RoundPayoutCalculator.cs](../../../../TeeTimeTally.API/Services/RoundPayoutCalculator.cs#L118-L149) & [CompleteRoundEndpoint.cs](../../../../TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs#L226-L239)):**
   * Only 1st place receives `overallWinnerPayoutPool`, and any tie for 1st throws `409 Conflict` requiring a single manual winner override rather than supporting Top-3 (`50/30/20`) splits with automatic tie-sharing.
   * Unclaimed closing skin rollovers are always subtracted from `overallWinnerPayoutPool` rather than optionally flowing back into the round's leaderboard pot.

---

## 2. Proposed Capabilities

### 2.1 Optional CTH (`cth_enabled`)
* Add a clean **`Enable Closest to the Hole (CTH)`** toggle to `FinancialEditorCard.vue` (default `true` for existing groups).
* When `cth_enabled == false`:
  * `cth_payout_formula` defaults to `"0"` and is hidden in the editor.
  * `CompleteRoundRequest.CthWinnerGolferId` becomes `Guid?` (`null` allowed and enforced when `calculated_cth_payout == 0`).
  * `FinalizationControls.vue` skips the CTH winner selector, and `PayoutSummary.vue` omits the CTH card.

### 2.2 Optional Skins (`skins_enabled`)
* Add a clean **`Enable Skins Game`** toggle to `FinancialEditorCard.vue` (default `true` for existing groups).
* When `skins_enabled == false`:
  * `skin_value_formula` defaults to `"0"` and is hidden in the editor.
  * 100% of `totalPot - actualCthPaidOut` flows into the **Leaderboard Payout Pool** (e.g., a pure **Scramble with Top 3** or **Stroke Play with Top 3**!).
  * `Scorecard.vue` hides skin highlighting/live skins strip (Card `007`), and `PayoutSummary.vue` omits the Skins & Rollover sections.

### 2.3 Configurable Multi-Place Leaderboard Payouts (`overall_payout_splits`)
* Allow any group to pay **1st only**, **Top 2**, **Top 3**, or custom percentage splits summing to `100%`:
  * **1st Only (Current Default):** `[1.00]`
  * **Top 2:** `[0.65, 0.35]` (or `[0.60, 0.40]`)
  * **Top 3:** `[0.50, 0.30, 0.20]` (or `[0.55, 0.30, 0.15]`)
* **Deterministic Tie Handling (`place_tie_rule`):**
  * **`'SplitPot'` (Default for multi-place):** Tied teams/players split the sum of the occupied places' shares evenly. Example under `[0.50, 0.30, 0.20]`: a 2-way tie for 1st splits `(50% + 30%) / 2 = 40%` each, and the next team takes `20%` for 3rd. No blocking `409 Conflict`!
  * **`'ManualOverride'` (Existing 1st-only behavior):** Preserved when `overall_payout_splits.Length == 1` and the group prefers manual tiebreaker selection.
* **Optional Rollover Inclusion (`include_unclaimed_rollover_in_overall`):**
  * When `skins_enabled == true` and `include_unclaimed_rollover_in_overall == true`, closing unclaimed skin rollovers stay in that night's round and feed into `overallWinnerPayoutPool` instead of sitting unallocated.

---

## 3. Database Schema Design (Backward-Compatible)

```sql
ALTER TABLE group_financial_configurations
    ADD COLUMN IF NOT EXISTS skins_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS cth_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS overall_payout_splits DECIMAL(5, 4)[] NOT NULL
        DEFAULT ARRAY[1.0000]::DECIMAL(5, 4)[],
    ADD COLUMN IF NOT EXISTS place_tie_rule TEXT NOT NULL DEFAULT 'SplitPot'
        CHECK (place_tie_rule IN ('SplitPot', 'ManualOverride')),
    ADD COLUMN IF NOT EXISTS include_unclaimed_rollover_in_overall BOOLEAN NOT NULL DEFAULT FALSE;
```

* Every existing `group_financial_configurations` row inherits `skins_enabled = TRUE`, `cth_enabled = TRUE`, `overall_payout_splits = [1.0000]`, `include_unclaimed_rollover_in_overall = FALSE`—**zero breaking changes**.

---

## 4. Backend (`TeeTimeTally.API`) Changes

1. **`FinancialValidationService.cs`:**
   * Skip skin formula evaluation (evaluate to `0m`) when `skinsEnabled == false`; skip CTH evaluation (`0m`) when `cthEnabled == false`.
   * Validate `overallPayoutSplits`: non-empty (`1..5` places), every weight `> 0`, `Math.Abs(splits.Sum() - 1.0000m) < 0.0001m`.
   * Keep the invariant `remainingForWinner > 0` (or `>= 0` if a pure skins+CTH game ever pays 100% to skins/CTH) and display `1st / 2nd / 3rd` projected payouts in `FinancialSimulationRow`.
2. **`RoundPayoutCalculator.cs`:**
   * Accept `Guid? cthWinnerGolferId` (nullable), `IReadOnlyList<decimal> overallPayoutSplits`, `string placeTieRule`, and `bool includeUnclaimedRolloverInOverall`.
   * When `calculatedSkinValuePerHole == 0m`, short-circuit the 18-hole skins loop cleanly (`SkinPayouts = []`, `TotalSkinsPaidOut = 0m`).
   * Distribute `overallWinnerPayoutPool` across ranked teams using `overallPayoutSplits` + position-sharing tie logic + `FloorCents` per player.
   * Keep exact cent reconciliation: `TotalSkinsPaidOut + ActualCthPaidOut + TotalOverallWinnerPayoutPaid + UnclaimedRollover + RoundingRemainder == TotalPot`.
3. **`CompleteRoundEndpoint.cs`:**
   * Change `CompleteRoundRequest.CthWinnerGolferId` to `Guid?`.
   * Only require `CthWinnerGolferId` when `roundDetails.CalculatedCthPayout > 0m`.
   * Record `Place` (`1`, `2`, `3`) in `OverallWinnerPayoutResponse` and `round_payout_summary.breakdown` JSONB (`{ "skinsWinnings", "cthWinnings", "overallWinnings", "overallPlace" }`).

---

## 5. Frontend (`TeeTimeTally.Web`) Changes

* **`FinancialEditorCard.vue`:**
  * Add checkboxes for **Skins Game** and **Closest to the Hole (CTH)**; disable/hide the corresponding formula inputs when unchecked.
  * Add a **Leaderboard Payout Split** selector (`1st Only (100%)`, `Top 2 (65% / 35%)`, `Top 3 (50% / 30% / 20%)`, or `Custom`).
  * Show projected `1st / 2nd / 3rd` columns in the simulation preview table.
* **`FinalizationControls.vue` & `PayoutSummary.vue`:**
  * Hide the CTH winner dropdown when `round.financials.perRoundCalculatedCthPayout === 0`.
  * Render multi-place leaderboard winners (`1st`, `2nd`, `3rd` with `T1` / `T2` tie badges) cleanly in `PayoutSummary.vue`.

---

## 6. Acceptance Criteria
- [ ] Groups can disable **CTH** (`cth_enabled = false`) and finalize rounds with `CthWinnerGolferId = null`.
- [ ] Groups can disable **Skins** (`skins_enabled = false`) so 100% of the pot (minus optional CTH) pays out to the leaderboard (e.g., Scramble with Top 3 or Stroke Play with Top 3).
- [ ] `RoundPayoutCalculator` accurately pays `1st / 2nd / 3rd` according to `overall_payout_splits`, splits tied positions cleanly without blocking `409` errors, and reconciles to the cent.
- [ ] Existing groups with `Skins + CTH + 1st Only` behave identically to today with zero migration friction.
- [ ] xUnit tests in `TeeTimeTally.Tests/RoundPayoutCalculatorTests.cs` and `FinancialValidationServiceTests.cs` cover no-CTH, no-Skins, Top-3 splits, 2-way/3-way ties across paid boundaries, and rollover inclusion.
