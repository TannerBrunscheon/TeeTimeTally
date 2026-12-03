# Proposal 08 — Flighted Tournaments: Tournament Groups, NCalc Payout Validator, Leaderboards & Payouts

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.Database` (Flyway `V7`), `TeeTimeTally.API` (`Services/TournamentFinancialValidationService.cs`, `Services/TournamentPayoutCalculator.cs`, `Endpoints/Groups/*`, `Endpoints/Financials/*`, `Endpoints/Rounds/*`, `Endpoints/Tournaments/*`), `TeeTimeTally.Web` (`CreateGroupView.vue`, `TournamentFinancialEditorCard.vue`, `CreateRoundView.vue`, `Scorecard.vue`, `TournamentLeaderboardView.vue`, `PublicLeaderboardView.vue`)  
> **Synergy:** Reuses the existing **NCalc** expression engine (`FinancialValidationService.cs`), unlinked golfer stubs (`golfers.full_name` + `email`), `round_scores`, and `round_payout_summary.breakdown` JSONB. Pairs cleanly with Cards `006` (Hole-by-Hole mobile entry), `008` (per-hole pars & live `Thru N (+/-)` to-par leaderboard), and `017` (optional Net divisions).  
> **Goal:** Extend TeeTimeTally beyond weekly skins scrambles so organizers can create a **Tournament Group** (with name, organizer email, and roster), configure **flighting and payout formulas** validated through an NCalc simulation matrix just like the skins game, run live flighted leaderboards (including optional public QR/TV view), and calculate cent-exact or `$5`-rounded flight & pin-prize payouts.

---

## 1. Feasibility Assessment & Architectural Verdict

### Why This Fits TeeTimeTally Well
Most of the hard domain primitives already exist in [V1__init.sql](../../../../TeeTimeTally.Database/migrations/V1__init.sql):
1. **Unlinked Golfer Stubs (`golfers`):** Already supports `full_name` + nullable `email` with `auth0_user_id IS NULL` (case-insensitive unique email index in `V5`). Guests can be registered by name + email without ever creating an Auth0 login.
2. **Immutable Versioned Financial Configs + NCalc Simulator:** [FinancialValidationService.cs](../../../../TeeTimeTally.API/Services/FinancialValidationService.cs) and [FinancialEditorCard.vue](../../../../TeeTimeTally.Web/src/views/Groups/GroupDetail/FinancialEditorCard.vue) already implement the exact "write formulas $\rightarrow$ simulate across field sizes $\rightarrow$ lock validated config" workflow.
3. **18-Hole Team Scoring & JSONB Payouts:** `round_teams`, `round_participants`, `round_scores`, and `round_payout_summary (breakdown JSONB)` map cleanly onto tournament teams, 18-hole scorecards, and flight payout receipts.

### Critical Domain Differences & Traps to Design Around
Running a flighted golf tournament is **not** just a skins game with bigger numbers. Six structural assumptions in the current codebase must be explicitly addressed:

| Area | Current Skins Scramble Assumption | Flighted Tournament Reality |
| :--- | :--- | :--- |
| **Field & Team Sizes** | `rounds.num_players >= 6`, 2–3 person teams (`StartRoundEndpoint.cs`), simulator caps at `maxPlayers = 30` | 1-person stroke play, 2-person best-ball, or **4-person scrambles** up to `36–60` teams (`144–240` players). |
| **Entry Fee vs. Prize Pool** | 100% of `num_players * buy_in` is paid out (`total_pot`) | Players often pay `$60` entry where `$35` covers greens/meal/charity and `$25` enters the prize pool—or sponsors add `+$500` to the purse. |
| **Flight Assignment** | None (single flat field) | **Score-Flighted** (most common in local scrambles: play 18 holes, sort scores, cut into $F$ flights) **or Pre-Flighted** (assigned by handicap/division before play). |
| **Boundary & Place Ties** | Single overall winner tie throws `409 Conflict` requiring manual override (`CompleteRoundEndpoint.cs`) | Two distinct tie types: **(a) Flight-boundary ties** (who drops from Championship into 1st Flight?) and **(b) Within-flight place ties** (split `1st + 2nd` pot vs. USGA scorecard playoff). |
| **Side Games / Pin Prizes** | Mandatory skins + single `cth_winner_golfer_id` (`remainingForWinner > 0`) | Multiple flag/pin prizes (CTH #4, CTH #12, Long Drive #9, Long Putt #18), optional separate skins pot, or **zero skins**. |
| **Leaderboard Visibility** | `[Authorize]` + group membership required (`GetRoundByIdEndpoint.cs`) | 72 tournament guests will **not** sign up for Auth0 just to check standings. Needs an opt-in **read-only public share link / QR code** (no emails exposed). |

---

## 2. Group Type vs. Round Type — Recommended Model

Use **both** a Group-level type and a snapshotted Round-level type (defaulting to existing behavior so 100% of existing groups and rounds are unaffected):

1. **`groups.group_type` (`'League'` | `'Tournament'`, default `'League'`):**
   * **`League`** (all existing groups): Recurring weekly skins/scramble groups with `YearEndReportBuilder`, active skins financial config, and member history.
   * **`Tournament`**: Purpose-built event group created with **Tournament Name**, **Organizer Contact Email**, optional **Event Description**, **Default Course**, and an active **Tournament Financial Configuration**. Excluded from recurring weekly league summaries by default, with a tournament-tailored `GroupDetailView` (Registration/Teams Roster, Flight & Payout Rules, Live Leaderboard & Public Share Link).
2. **`rounds.round_type` (`'SkinsScramble'` | `'FlightedTournament'`, default `'SkinsScramble'`):**
   * Defaults from the parent group's `group_type`, **and** allows a `League` group (like Readlyn Crew) to run a one-off **Season-End Flighted Tournament** without creating a throwaway group.
3. **Why a Sibling `tournament_financial_configurations` Table Beats Overloading `group_financial_configurations`:**
   * Weekly skins configs (`buy_in_amount`, `skin_value_formula`, `cth_payout_formula`) and flighted tournament configs (entry basis, prize pool / house-cut formula, flight count & weights, multi-place formulas, tiebreaker rules, pin prizes) have fundamentally different validation invariants. Keeping `tournament_financial_configurations` as an immutable sibling table preserves strict `NOT NULL` guarantees on both tables and prevents nullable-column sprawl.

---

## 3. NCalc Tournament Payout Parser & Validator (`TournamentFinancialValidationService.cs`)

Mirror the proven pattern in [FinancialValidationService.cs](../../../../TeeTimeTally.API/Services/FinancialValidationService.cs) and [ValidateFinancialConfigurationEndpoint.cs](../../../../TeeTimeTally.API/Endpoints/Financials/ValidateFinancialConfigurationEndpoint.cs) using the **existing `NCalc` package** already in `TeeTimeTally.API.csproj`.

### 3.1 Supported Variables & Safe Functions
Expose a clean, predictable parameter dictionary to every formula:

| Variable | Meaning | Example |
| :--- | :--- | :--- |
| `[teams]` | Number of entered teams (or individual players if `teamSize == 1`) | `24` |
| `[players]` | Total participating golfers (`[teams] * [teamSize]` or actual count) | `96` |
| `[teamSize]` | Configured players per team (`1..4`) | `4` |
| `[entryFee]` | Entry fee amount (per player or per team, per `entry_fee_basis`) | `60.00` |
| `[totalCollected]` | Gross entry fees collected (`[players] * [entryFee]` or `[teams] * [entryFee]`) | `5760.00` |
| `[prizePool]` | Evaluated output of `PrizePoolFormula` (after greens/charity/sponsor adjustments) | `2900.00` |
| `[flights]` | Evaluated integer output of `FlightCountFormula` | `3` |
| `[pinPrizesTotal]` | Evaluated output of `PinPrizesFormula` | `200.00` |
| `[flightPool]` | Net prize pool allocated to a given flight (`([prizePool] - [pinPrizesTotal]) * flightWeight`) | `900.00` |

Safe built-in functions enabled in NCalc: `Floor`, `Ceiling`, `Round`, `Min`, `Max`, `If` (plus a custom `RoundDownTo(value, increment)` helper registered on `Expression.EvaluateFunction` so directors can write `RoundDownTo([flightPool] * 0.50, 5)` for clean `$5` cash envelopes!).

### 3.2 Example Tournament Configurations (Presets)

**Preset A — Classic Local 4-Person Scramble (Score-Flighted, Equal Flights, `$5` Cash Envelopes):**
* `EntryFeeBasis`: `PerTeam`, `EntryFee`: `$240` (`$60/player`), `TeamSize`: `4`
* `PrizePoolFormula`: `[totalCollected] - ([teams] * 140) + 200` *(keeps `$140/team` for course/meal, adds `$200` sponsor money)*
* `FlightCountFormula`: `if([teams] < 12, 2, if([teams] < 24, 3, 4))`
* `PinPrizesFormula`: `4 * 25` *(4 flag prizes @ `$25`)*
* `PlacePayoutFormulas` (per flight):
  * 1st: `RoundDownTo([flightPool] * 0.50, 5)`
  * 2nd: `RoundDownTo([flightPool] * 0.30, 5)`
  * 3rd: `RoundDownTo([flightPool] * 0.20, 5)`

**Preset B — Weighted Flights (Championship Pays Higher):**
* `FlightWeights`: `[1.20, 1.00, 0.80]` *(normalized by sum `3.00`, so Championship gets `40%`, 1st Flight `33.3%`, 2nd Flight `26.7%`)*

**Preset C — Individual Stroke Play (1-Person Teams, 2 Flights):**
* `EntryFeeBasis`: `PerPlayer`, `TeamSize`: `1`, `FlightMode`: `PreFlighted`

### 3.3 Validation & Simulation Endpoint (`POST /api/financials/validate-tournament`)
Simulates `teamCount` across `[minTeams..maxTeams]` (e.g., `6..36` teams, configurable) and verifies **every row**:
1. All NCalc expressions parse and evaluate cleanly without errors or negative values.
2. `[prizePool] > 0` and `[pinPrizesTotal] >= 0` and `[pinPrizesTotal] < [prizePool]`.
3. `1 <= [flights] <= [teams]` and each flight has at least as many teams as paid places (or warns cleanly if `teamsInFlight < paidPlaces` for small fields).
4. **Solvency Guarantee:** `sum(allFlightPlacePayouts) + [pinPrizesTotal] <= [prizePool]` (never overpays the pot!).
5. Computes exact **Rounding Remainder** (`[prizePool] - totalAllocated`) so the director sees whether `$5` rounding leaves `$10` extra for 1st-place Championship or club jar—and displays the full simulation matrix in `TournamentFinancialEditorCard.vue` before allowing save!

---

## 4. Flighting, Tiebreakers & Payout Calculation (`TournamentPayoutCalculator.cs`)

Create a pure, I/O-free `TeeTimeTally.API/Services/TournamentPayoutCalculator.cs` (tested exhaustively in `TeeTimeTally.Tests/TournamentPayoutCalculatorTests.cs`).

### 4.1 Automatic Score-Flighting Algorithm (`FlightMode == 'ScoreFlighted'`)
1. Rank all completed teams by `TotalScore` ascending (18-hole gross, or net if paired with Card `017`).
2. **Flight Boundary Tiebreaking:** When two or more teams are tied at the exact cut line between Flight $k$ and Flight $k+1$, resolve deterministically using the **USGA Scorecard Playoff** computed directly from `round_scores`:
   * **Step 1:** Back 9 total (Holes 10–18) — lower wins higher flight.
   * **Step 2:** Last 6 holes (Holes 13–18).
   * **Step 3:** Last 3 holes (Holes 16–18).
   * **Step 4:** Hole 18 (then descending Hole 17 $\rightarrow$ 1).
   * **Step 5 (Explicit Scorer Override):** If still tied (or if the director uses a different house rule, e.g., chip-off or keeping all tied teams in the higher flight), `PreviewFlights` flags the boundary tie and accepts `FlightOverrides` before finalizing.
3. **Balanced Flight Splitting:** For $T$ teams and $F$ flights, base size $q = \lfloor T / F \rfloor$ and remainder $r = T \bmod F$. Extra teams go to the top (or bottom, configurable via `RemainderPlacement`: `'TopFlights'` | `'BottomFlights'`, default `'BottomFlights'` so Championship stays tight).

### 4.2 Within-Flight Payout Ties
Configurable per tournament (`PlaceTieRule`):
* **`'SplitPot'` (Default):** Tied teams split the sum of the occupied places' payouts evenly (e.g., 2-way tie for 1st splits `(1st + 2nd) / 2`, next team finishes 3rd). Uses `FloorCents` per player and tracks `RoundingRemainder`.
* **`'ScorecardPlayoff'`:** Applies the same USGA Scorecard Playoff (`Back 9 -> Last 6 -> Last 3 -> Hole 18`) so each paid place has a distinct team.

---

## 5. Database Schema Design (`V7__flighted_tournaments.sql`)

100% backward-compatible with every existing League group and finalized Skins round:

```sql
-- 1. Discriminate League vs Tournament groups + organizer contact metadata
ALTER TABLE groups
    ADD COLUMN IF NOT EXISTS group_type TEXT NOT NULL DEFAULT 'League'
        CHECK (group_type IN ('League', 'Tournament')),
    ADD COLUMN IF NOT EXISTS contact_email TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT;

-- 2. Immutable, versioned tournament payout & flighting configurations
CREATE TABLE IF NOT EXISTS tournament_financial_configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    entry_fee_amount DECIMAL(10, 2) NOT NULL CHECK (entry_fee_amount >= 0),
    entry_fee_basis TEXT NOT NULL DEFAULT 'PerTeam'
        CHECK (entry_fee_basis IN ('PerPlayer', 'PerTeam')),
    default_team_size SMALLINT NOT NULL DEFAULT 4
        CHECK (default_team_size BETWEEN 1 AND 4),
    prize_pool_formula TEXT NOT NULL,
    flight_mode TEXT NOT NULL DEFAULT 'ScoreFlighted'
        CHECK (flight_mode IN ('ScoreFlighted', 'PreFlighted')),
    flight_count_formula TEXT NOT NULL,
    flight_names TEXT[] NOT NULL DEFAULT ARRAY['Championship', '1st Flight', '2nd Flight', '3rd Flight'],
    flight_weights DECIMAL(6, 4)[] NOT NULL DEFAULT ARRAY[1.0000]::DECIMAL(6, 4)[],
    place_payout_formulas TEXT[] NOT NULL, -- NCalc formulas for 1st, 2nd, 3rd... per flight
    pin_prizes_formula TEXT NOT NULL DEFAULT '0',
    place_tie_rule TEXT NOT NULL DEFAULT 'SplitPot'
        CHECK (place_tie_rule IN ('SplitPot', 'ScorecardPlayoff')),
    boundary_tie_rule TEXT NOT NULL DEFAULT 'ScorecardPlayoff'
        CHECK (boundary_tie_rule IN ('ScorecardPlayoff', 'ManualOverride')),
    payout_rounding_increment DECIMAL(10, 2) NOT NULL DEFAULT 0.01
        CHECK (payout_rounding_increment IN (0.01, 1.00, 5.00)),
    is_validated BOOLEAN NOT NULL DEFAULT FALSE,
    validated_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ
);

ALTER TABLE groups
    ADD COLUMN IF NOT EXISTS active_tournament_configuration_id UUID
        REFERENCES tournament_financial_configurations(id) ON DELETE RESTRICT;

-- 3. Extend rounds for tournament type, config snapshot & optional public leaderboard token
ALTER TABLE rounds
    ADD COLUMN IF NOT EXISTS round_type TEXT NOT NULL DEFAULT 'SkinsScramble'
        CHECK (round_type IN ('SkinsScramble', 'FlightedTournament')),
    ADD COLUMN IF NOT EXISTS tournament_configuration_id UUID
        REFERENCES tournament_financial_configurations(id) ON DELETE RESTRICT,
    ADD COLUMN IF NOT EXISTS public_leaderboard_token UUID UNIQUE,
    ADD COLUMN IF NOT EXISTS calculated_prize_pool DECIMAL(10, 2),
    ALTER COLUMN financial_configuration_id DROP NOT NULL;

ALTER TABLE rounds
    DROP CONSTRAINT IF EXISTS rounds_num_players_check,
    ADD CONSTRAINT rounds_num_players_check CHECK (num_players >= 2);

-- Ensure every round references the config matching its round_type
ALTER TABLE rounds
    ADD CONSTRAINT chk_rounds_config_matches_type CHECK (
        (round_type = 'SkinsScramble' AND financial_configuration_id IS NOT NULL)
        OR (round_type = 'FlightedTournament' AND tournament_configuration_id IS NOT NULL)
    );

-- 4. Persisted flights per tournament round
CREATE TABLE IF NOT EXISTS round_flights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    round_id UUID NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
    flight_number SMALLINT NOT NULL CHECK (flight_number >= 1),
    flight_name TEXT NOT NULL,
    allocated_pool DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    UNIQUE (round_id, flight_number)
);

-- 5. Snapshot flight assignment & placement on round_teams
ALTER TABLE round_teams
    ADD COLUMN IF NOT EXISTS flight_id UUID REFERENCES round_flights(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS flight_place SMALLINT,
    ADD COLUMN IF NOT EXISTS entry_paid BOOLEAN NOT NULL DEFAULT TRUE;

-- 6. Multi-hole pin / flag prizes for tournaments
CREATE TABLE IF NOT EXISTS round_pin_prizes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    round_id UUID NOT NULL REFERENCES rounds(id) ON DELETE CASCADE,
    hole_number SMALLINT CHECK (hole_number BETWEEN 1 AND 18),
    label TEXT NOT NULL, -- e.g. "Closest to Pin #7", "Longest Drive #14"
    payout_amount DECIMAL(10, 2) NOT NULL CHECK (payout_amount >= 0),
    winner_golfer_id UUID REFERENCES golfers(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_round_flights_round_id ON round_flights (round_id);
CREATE INDEX IF NOT EXISTS idx_round_pin_prizes_round_id ON round_pin_prizes (round_id);
CREATE INDEX IF NOT EXISTS idx_round_teams_flight_id ON round_teams (flight_id) WHERE flight_id IS NOT NULL;
```

---

## 6. Backend (`TeeTimeTally.API`) Endpoints

1. **`POST /api/groups` & `PUT /api/groups/{GroupId:guid}`:**
   * Accept `GroupType` (`"League"` | `"Tournament"`), `ContactEmail` (validated email when provided), `Description`, and `OptionalInitialTournamentFinancials` when `GroupType == "Tournament"`.
2. **`POST /api/financials/validate-tournament`:**
   * Runs `TournamentFinancialValidationService.SimulateAsync(...)` across `minTeams..maxTeams` and returns `TournamentSimulationResult` (`IsValid`, `Errors`, `Warnings`, and per-team-count rows showing `TotalCollected`, `PrizePool`, `FlightCount`, `PinPrizesTotal`, per-flight place payouts, and `RoundingRemainder`).
3. **`POST /api/groups/{GroupId:guid}/roster/bulk` (Tournament Quick Registration):**
   * Accepts a list of teams (`TeamName`, `Members: [{ FullName, Email }]`). For each golfer, matches existing active golfer by case-insensitive `email` (`V5` index) or creates an unlinked golfer stub, enrolls them in `group_members`, and returns the resolved team roster ready for `StartRound`.
4. **`POST /api/groups/{GroupId:guid}/rounds` (`StartRoundEndpoint.cs`):**
   * When `round_type == 'FlightedTournament'`, allows `teamSize` `1..4` (no 2/3-person restriction), evaluates `PrizePoolFormula`, creates `round_flights` immediately if `PreFlighted`, and optionally generates `public_leaderboard_token`.
5. **`GET /api/rounds/{RoundId:guid}/flights/preview`:**
   * Computes live projected flights (using current scores + USGA tiebreak preview), surfaces any **flight-boundary ties** for scorer review, and shows projected dollar payouts per flight/place.
6. **`POST /api/rounds/{RoundId:guid}/complete-tournament` (or branch inside `CompleteRoundEndpoint.cs`):**
   * Locks round `FOR UPDATE`, applies optional `FlightOverrides` and `PinPrizeWinners`, runs `TournamentPayoutCalculator.Calculate(...)`, persists `round_flights`, `round_teams.flight_id / flight_place`, `round_pin_prizes`, and `round_payout_summary` (with JSONB breakdown `{ flightName, flightPlace, flightWinnings, pinPrizeWinnings }`), and transitions round to `Finalized`.
7. **`GET /api/public/leaderboards/{ShareToken:guid}` (`[AllowAnonymous]`):**
   * Read-only public leaderboard returning tournament name, course/pars, live flights, team names, member display names (never emails!), thru-hole, gross/to-par scores, and finalized flight payouts. Ideal for clubhouse TVs or a QR code on the cart sheet.

---

## 7. Frontend (`TeeTimeTally.Web`) UX Plan

### 7.1 `CreateGroupView.vue` — Group Type Toggle + Tournament Setup
```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Create New Group                                                           │
│                                                                            │
│ Group Type:   [ 🏌️ Weekly Skins League  |  🏆 Flighted Tournament ]        │
│                                                                            │
│ Tournament Name: [ Maple Hills Fall 4-Person Scramble          ]           │
│ Organizer Email: [ director@maplehillsgolf.com                 ]           │
│ Default Course:  [ Maple Hills                               ▼ ]           │
│                                                                            │
│ ── Tournament Financial & Flight Formula Validator (NCalc) ──────────────  │
│ Entry Fee: [$240.00] [Per Team ▼]   Team Size: [4 ▼]                       │
│ Prize Pool Formula:    [ [totalCollected] - ([teams] * 140) + 200        ] │
│ Flight Count Formula:  [ if([teams] < 12, 2, if([teams] < 24, 3, 4))     ] │
│ Flight Mode:           (●) Score-Flighted (Cut After 18)  ( ) Pre-Flighted │
│ Pin Prizes Formula:    [ 4 * 25                                          ] │
│ Per-Flight Payouts:    1st: [RoundDownTo([flightPool] * 0.50, 5)]          │
│                        2nd: [RoundDownTo([flightPool] * 0.30, 5)]          │
│                        3rd: [RoundDownTo([flightPool] * 0.20, 5)]          │
│                                                                            │
│ [ ✓ Validate & Simulate (6–36 Teams) ]                                     │
│ Teams │ Collected │ Prize Pool │ Flights │ 1st / 2nd / 3rd (per Flt) │ Rem │
│  12   │  $2,880   │   $1,400   │    3    │  $200 / $120 / $80        │  $0 │
│  24   │  $5,760   │   $2,600   │    4    │  $300 / $180 / $120       │  $0 │
└────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Live Flighted Leaderboard (`TournamentLeaderboardView.vue` + `PublicLeaderboardView.vue`)
* **Flight Tabs:** `All Teams` | `Championship` | `1st Flight` | `2nd Flight` (plus a `Projected Flights` badge while `InProgress` for score-flighted tournaments).
* **TV / Clubhouse Auto-Refresh Mode:** Polls every 30s on `/t/{shareToken}`, highlights current `In the Money` rows (1st/2nd/3rd per flight) in Augusta Green/Masters Gold, and renders a printable QR code for the organizer.
* **Finalization Modal (`FinalizationControls.vue`):** Shows any boundary ties (with USGA Back-9 / Last-6 / Last-3 breakdown), lets the scorer assign Pin Prize winners and confirm/override flight cuts, then locks payouts.

---

## 8. Phased Delivery Plan

* **Phase 1 (MVP — 18-Hole Flighted Tournament):** `V7` schema migration, `group_type = 'Tournament'` + `contact_email`, NCalc `TournamentFinancialValidationService` + simulator UI, bulk name+email team registration, `TournamentPayoutCalculator` (Score-Flighted + Pre-Flighted + USGA tiebreak + SplitPot/CardPlayoff), and flighted leaderboard + payout summary.
* **Phase 2 (Clubhouse Experience):** Opt-in public QR/TV leaderboard (`/t/{shareToken}`), CSV paste import for 20+ teams, multi-hole pin prizes, and optional Tournament Skins side game.
* **Phase 3 (Multi-Day & Net Divisions):** 36-hole (2-round) cumulative tournament totals inside a Tournament group and optional Gross/Net flights powered by Card `017`.

---

## 9. Acceptance Criteria
- [ ] Creating a `Tournament` group captures `name`, `contactEmail`, `description`, `defaultCourseId`, and a validated NCalc tournament financial configuration without affecting existing `League` groups.
- [ ] `POST /api/financials/validate-tournament` simulates team counts across `minTeams..maxTeams`, verifies `sum(payouts) + pinPrizes <= prizePool`, supports `RoundDownTo(val, 5)`, and rejects invalid or over-allocated formulas with row-level errors.
- [ ] Tournament rounds support `1..4` players per team (`num_players >= 2`) and bulk team registration by `fullName` + `email` (reusing existing golfers by case-insensitive email or creating unlinked stubs).
- [ ] `TournamentPayoutCalculator` accurately assigns both `PreFlighted` and `ScoreFlighted` teams, breaks boundary ties via USGA Scorecard Playoff (`Back 9 -> Last 6 -> Last 3 -> Hole 18`) with manual override support, handles `SplitPot` vs `ScorecardPlayoff` place ties, and reconciles payouts to the cent.
- [ ] Finalized payouts persist cleanly into `round_flights`, `round_teams`, `round_pin_prizes`, and `round_payout_summary` (`JSONB` breakdown) without impacting weekly `YearEndReportBuilder` calculations for League groups.
- [ ] Optional public share token exposes a read-only flighted leaderboard (`/t/{shareToken}`) with zero PII (no golfer emails) and no Auth0 login required.
- [ ] xUnit tests in `TeeTimeTally.Tests/` cover NCalc tournament simulation edge cases, USGA card-off tiebreakers, boundary overrides, split-pot ties, and `$5` rounding remainders.
