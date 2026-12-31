# TeeTimeTally Domain Glossary

Canonical terminology for TeeTimeTally. Align API DTOs, SQL columns, UI labels, and plans with these terms.

| Term | Definition | Primary Storage / Symbol |
| :--- | :--- | :--- |
| **Golfer** | A player or user profile. May be **linked** (`auth0_user_id IS NOT NULL`) or **unlinked** (created by a scorer before Auth0 signup, auto-linked on first login by case-insensitive email match). | `golfers`, `CurrentGolferContext` |
| **System Admin** | Global administrator (`golfers.is_system_admin = TRUE`). Manages golfers (`/admin`), courses, and can view/score any group. | `AuthPolicies.AdminOnly`, `ICurrentGolferService.IsSystemAdmin` |
| **Group** | A recurring golf league/crew with a member roster and versioned financial configuration. | `groups`, `group_members` |
| **Scorer** | Per-group scoring role (`group_members.is_scorer = TRUE`). Can create rounds, submit scores, finalize rounds, and edit group settings/members for that group. Creators are auto-assigned as Scorer. | `ICurrentGolferService.CanScoreGroup(groupId)` |
| **Standard User** | Any authenticated golfer. Can view/join groups they belong to, create new groups, and view round scorecards and reports for authorized groups. | `[Authorize]`, `ICurrentGolferService.CanViewGroup(groupId)` |
| **Course** | A golf course with `name` and `cth_hole_number` (1–18). Managed by System Admins; readable by all authenticated golfers. | `courses` |
| **Financial Configuration** | Immutable, versioned group payout rules (`buy_in_amount`, `skin_value_formula`, `cth_payout_formula`) validated via `NCalcAsync` across `6..30` players (`roundPlayers`). | `group_financial_configurations`, `FinancialValidationService` |
| **Round** | An 18-hole scramble event for a group at a course, progressing `SetupComplete` → `InProgress` → `Completed` → `Finalized`. | `rounds` |
| **Team** | A 2- or 3-person scramble pairing within a round. | `round_teams`, `round_participants` |
| **Skin** | Hole-level prize awarded to the sole lowest-scoring team on a hole. Ties push the skin pot forward as a **carryover** to the next hole. | `round_scores`, `RoundPayoutCalculator` |
| **Unclaimed Closing Rollover** | Any skin carryover pot still unclaimed after Hole 18. Subtracted from the overall winner pool in current Gross payout logic. | `RoundPayoutCalculationResult.FinalSkinRolloverAmount` |
| **CTH (Closest to the Hole)** | Single-player individual contest on the course's `cth_hole_number`. Paid out separately from team skins and overall winner. | `rounds.cth_winner_golfer_id`, `CthPayoutDetailResponse` |
| **Overall Winner Pool** | `totalPot - nominalSkinsWon - unclaimedClosingRollover - actualCthPaidOut`, split across winning team(s) using `FloorCents` per player. | `RoundPayoutCalculator` |
| **Rounding Remainder** | Sub-cent remainders accumulated when dividing payouts via `FloorCents` across 2- or 3-person teams so pot math reconciles exactly. | `RoundPayoutCalculationResult.RoundingRemainder` |
| **Soft Delete** | Logical removal via `is_deleted = TRUE` with partial unique indexes (`WHERE is_deleted = FALSE`) so historical round and payout references remain intact. | `golfers`, `groups`, `courses` |
