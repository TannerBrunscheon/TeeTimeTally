# Domain Knowledge — Scoring, Skins & Payout Math

> Source of truth grounded in `TeeTimeTally.API/Services/RoundPayoutCalculator.cs`, `FinancialValidationService.cs`, and `YearEndReportBuilder.cs`.

## 1. Financial Formula Validation (`FinancialValidationService.cs`)
- Group financial configs define `buyInAmount` (`> 0`), `skinValueFormula`, and `cthPayoutFormula`.
- Formulas are evaluated server-side using **`NCalcAsync`** (`ExpressionOptions.IgnoreCaseAtBuiltInFunctions`) with parameter `[roundPlayers]`.
- Every configuration is simulated across **`6..30` players** for **`18` holes**:
  - `totalPot = playerCount * buyInAmount`
  - `totalPotentialSkins = 18 * skinValue`
  - `remainingForWinner = totalPot - totalPotentialSkins - cthPayout`
  - Each row is valid only if both formulas evaluate cleanly, neither is negative, and `remainingForWinner > 0`.
- Client-side `new Function` evaluation is forbidden; `POST /api/financials/validate` runs the server simulation.

## 2. Skins & Carryover (`RoundPayoutCalculator.cs`)
- Holes `1..18` are evaluated in ascending order.
- Each hole stakes `calculatedSkinValuePerHole + currentCarryOverSkinValue`.
- If a single team has the minimum score on the hole, that team wins `skinValueAtStake` and carryover resets to `0`.
- If two or more teams tie for the minimum score, `skinValueAtStake` carries forward to the next hole.
- Any `currentCarryOverSkinValue` remaining after Hole 18 is recorded as `FinalSkinRolloverAmount` (`unclaimedClosingRollover`).
- Each team's cumulative skin winnings are divided once by `members.Count` using `FloorCents` to prevent multi-hole rounding drift.

## 3. CTH & Overall Winner Payouts
- **CTH:** If `calculatedCthPayout > 0` and `cthWinnerGolferId` is a valid round participant, pays `FloorCents(calculatedCthPayout)` directly to that golfer.
- **Overall Winner Pool:** `totalPot - nominalSkinsWon - unclaimedClosingRollover - actualCthPaidOut`.
- If positive, divided across `overallWinnerTeamIds` (`FloorCents`) and then across each team's `members.Count` (`FloorCents`).
- **Rounding Remainder:** `max(0, nominalSkinsWon - actualSkinsPaidOut) + max(0, overallWinnerPayoutPool - actualOverallPaidOut)`.
- **Cent-Exact Invariant:** `TotalSkinsPaidOut + ActualCthPaidOut + TotalOverallWinnerPayoutPaid + FinalSkinRolloverAmount + RoundingRemainder == totalPot`.

## 4. Reporting & PostgreSQL Precision
- Pure aggregation logic lives in `YearEndReportBuilder.cs` (zero DB/HTTP I/O) for xUnit testing in `TeeTimeTally.Tests`.
- Cast PostgreSQL `date` columns to `::timestamp` when mapping to .NET `DateTime`.
- Wrap unbounded JSONB `numeric` sums in `ROUND(..., 2)::numeric(12, 2)` in SQL so 3-player repeating decimals cannot overflow `.NET decimal`.
- Historical materialized views from `V2__year_end_report_views.sql` were dropped in `V3__drop_unused_materialized_views.sql`; reports query live normalized tables.
