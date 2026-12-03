# Proposal 09 — Round Setup Settings Gear & Flexible Team Sizes (`1..4` + Odd-Team Allocation)

> **Status:** Proposed  
> **Prerequisite For:** Card `021` (Group & Format Taxonomy — Stroke Play `1`-person teams) and Card `018` (Flighted Tournaments — `4`-person scrambles)  
> **Scope:** `TeeTimeTally.Database` (Flyway migration), `TeeTimeTally.API` (`Endpoints/Groups/*`, `Endpoints/Rounds/StartRoundEndpoint.cs`), `TeeTimeTally.Web` (`CreateRoundView.vue`, `GroupDetailView.vue`)  
> **Goal:** Replace the hardcoded 2/3-person team assumption and inline `"3-person teams"` dropdown in [CreateRoundView.vue](../../../../TeeTimeTally.Web/src/views/Rounds/CreateRoundView.vue) with a clean **Settings Gear (`⚙`) dropdown** that controls base team size (`1`, `2`, `3`, or `4`—defaulting to `2` for Leagues, `1` for Stroke Play, and `4` for Tournaments) and odd-player remainder allocation, while keeping the **Prepare Team Slots** and **Randomize Teams** buttons front-and-center.

---

## 1. Current Friction & Limitations

Today, both the frontend and backend hardcode 2-person and 3-person scramble teams:
1. **Hardcoded `numberOfThreePersonTeams` in [CreateRoundView.vue](../../../../TeeTimeTally.Web/src/views/Rounds/CreateRoundView.vue#L30-L64):**
   * The Step 4 toolbar always exposes a `"3-person teams:"` `<select>` alongside **Prepare Team Slots** and **Randomize Teams**.
   * There is no way to form **1-person individual entries** (for Stroke Play leagues) or **4-person teams** (for 4-man scrambles / Flighted Tournaments).
2. **Backend Constraints in [StartRoundEndpoint.cs](../../../../TeeTimeTally.API/Endpoints/Rounds/StartRoundEndpoint.cs#L240-L250) & [V1__init.sql](../../../../TeeTimeTally.Database/migrations/V1__init.sql#L134):**
   * `rounds.num_players` has `CHECK (num_players >= 6)` and `StartRoundRequestValidator` enforces `>= 6` players and 2–3 player teams.
   * Groups have no stored `default_team_size`, so every round assumes 2-person teams.

---

## 2. UX Design — Settings Gear (`⚙`) Dropdown in Round Setup

Place a compact **Settings Gear (`⚙`)** dropdown button in the Round Setup header / Group Selector & Team Formation bar (`CreateRoundView.vue`), keeping the primary workflow (**Prepare Team Slots** and **Randomize Teams**) uncluttered:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Step 1: Select a Group                                                     │
│ Group: [ Readlyn Crew (League · Skins)               ▼ ]   [ ⚙ Settings ]  │
└────────────────────────────────────────────────────────────────────────────┘
                                                                    │
                              ┌─────────────────────────────────────┴───────┐
                              │ Round Team Settings                         │
                              │ ─────────────────────────────────────────── │
                              │ Base Team Size:  [ 1 ] [ 2 ] [ 3 ] [ 4 ]    │
                              │   (Default: 2 for League · 4 for Tournament)│
                              │                                             │
                              │ Odd-Player Remainder Split (11 players):    │
                              │   [ 1 team of 3 + 4 teams of 2          ▼ ] │
                              │                                             │
                              │ [ ] Save as this group's default team size  │
                              └─────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────┐
│ Step 4: Form Teams                                                         │
│ [ 👥 Prepare Team Slots ]  [ 🔀 Randomize Teams ]   (2-man · 1 trio · ⚙)   │
└────────────────────────────────────────────────────────────────────────────┘
```

### Key UX Rules
1. **Smart Defaults by Group Type / Format (Synergy with Card `021`):**
   * **League (`Skins` / `Scramble`):** defaults to **`2`** players per team.
   * **League (`StrokePlay`):** defaults to **`1`** player per entry ("everyone for themselves", grouped under the League group).
   * **Tournament (`Flighted`):** defaults to **`4`** players per team.
   * Any group can persist its own `default_team_size` (`1..4`) in Group Settings or via the checkbox in the gear dropdown.
2. **Odd-Player Remainder Moved Into the Gear Dropdown:**
   * The existing `3-person teams` selector moves cleanly inside the `⚙` dropdown and generalizes to any `baseTeamSize` (`2`, `3`, or `4`):
     * `baseTeamSize = 2`, `11` players $\rightarrow$ options: `1 team of 3 + 4 teams of 2` (default), `3 teams of 3 + 1 team of 2`.
     * `baseTeamSize = 4`, `15` players $\rightarrow$ options: `1 team of 3 + 3 teams of 4` (default), `3 teams of 3 + 1 team of 4`, etc.
     * `baseTeamSize = 3`, `10` players $\rightarrow$ options: `2 teams of 2 + 2 teams of 3` (default) or `1 team of 4 + 2 teams of 3`.
     * `baseTeamSize = 1` (Individual Stroke Play) $\rightarrow$ remainder selector is hidden (`N` players = `N` individual entries!).
   * A compact muted pill next to the Step 4 buttons summarizes the active config (e.g., `2-man · 1 trio` or `Individual · 12 players`) and opens the gear dropdown on click.
3. **Individual Stroke Play (`baseTeamSize = 1`) Zero-Friction Flow:**
   * When `baseTeamSize === 1`, clicking **Prepare Team Slots** (or auto-generating on player selection) creates one 1-person `round_team` per golfer using the golfer's `FullName` as `TeamNameOrNumber`—no manual dropdown pairing required!
   * Because `round_scores`, `Scorecard.vue`, Hole-by-Hole scoring (Card `006`), and `RoundPayoutCalculator` all operate on `round_teams`, **1-person Stroke Play works across the entire scoring pipeline with zero special-case tables**.
4. **Keep Prepare & Randomize Untouched in Flow:**
   * For `baseTeamSize >= 2`, **Prepare Team Slots** and **Randomize Teams** (Fisher–Yates shuffle) remain the primary 1-tap actions in Step 4, simply reading `baseTeamSize` and the chosen remainder breakdown from the Settings Gear state.

---

## 3. Database & Backend Changes

### 3.1 Flyway Migration
```sql
ALTER TABLE groups
    ADD COLUMN IF NOT EXISTS default_team_size SMALLINT NOT NULL DEFAULT 2
        CHECK (default_team_size BETWEEN 1 AND 4);

ALTER TABLE rounds
    ADD COLUMN IF NOT EXISTS base_team_size SMALLINT NOT NULL DEFAULT 2
        CHECK (base_team_size BETWEEN 1 AND 4);

-- Relax minimum player count from 6 to 2 so small Stroke Play / 4-man groups work
ALTER TABLE rounds
    DROP CONSTRAINT IF EXISTS rounds_num_players_check,
    ADD CONSTRAINT rounds_num_players_check CHECK (num_players >= 2);
```

### 3.2 Backend (`TeeTimeTally.API`)
1. **`GroupContracts.cs` / `CreateGroupEndpoint.cs` / `UpdateGroupEndpoint.cs`:**
   * Add `DefaultTeamSize` (`short`, `1..4`) to group create/update requests and `GroupResponse`.
2. **`StartRoundEndpoint.cs` (`StartRoundRequestValidator`):**
   * Accept optional `BaseTeamSize` (`1..4`, defaulting from `groups.default_team_size`).
   * Relax `AllParticipatingGolferIds` minimum from `6` to `2` (or `>= 2` teams so there is always a competition).
   * Validate each team has `1..4` distinct participants (or `1..5` if a 5-person overflow option is ever enabled) and every participating golfer is assigned to exactly one team.
3. **`FinancialValidationService.cs`:**
   * Lower `minPlayers` simulation bound from `6` to `2` (or configurable by group type) so smaller stroke-play / 4-man test fields validate cleanly.

---

## 4. Acceptance Criteria
- [ ] `groups` persists `default_team_size` (`1..4`, defaulting to `2` for existing groups) and `rounds` snapshots `base_team_size`.
- [ ] `CreateRoundView.vue` provides a **Settings Gear (`⚙`) dropdown** to set `Base Team Size` (`1..4`) and odd-player remainder splits, removing the cluttered inline `"3-person teams"` select from Step 4.
- [ ] **Prepare Team Slots** and **Randomize Teams** remain primary buttons in Step 4 and honor the gear's team size and remainder configuration.
- [ ] Setting `Base Team Size = 1` automatically creates 1-person entries (`TeamNameOrNumber = FullName`) so Stroke Play ("all for themselves") works seamlessly in `Scorecard.vue` and `RoundPayoutCalculator`.
- [ ] Setting `Base Team Size = 4` supports 4-person scrambles with remainder 3-person teams cleanly.
- [ ] Backend unit & validator tests cover `1`-person, `2`-person (with trios), `3`-person, and `4`-person (with threesomes) team formations.
