# Proposal 11 — Group & Format Taxonomy: `League` (`Skins` | `Scramble` | `StrokePlay`) vs. `Tournament` (`Flighted`)

> **Status:** Proposed  
> **Depends On:** Card `019` (Settings Gear & Flexible Team Sizes `1..4`) and Card `020` (Optional CTH, Optional Skins & Multi-Place Payouts)  
> **Prerequisite For:** Card `018` (Flighted Tournaments)  
> **Scope:** `TeeTimeTally.Database` (Flyway migration), `TeeTimeTally.API` (`Endpoints/Groups/*`, `Endpoints/Rounds/*`, `Services/YearEndReportBuilder.cs`), `TeeTimeTally.Web` (`CreateGroupView.vue`, `GroupsIndexView.vue`, `GroupDetailView.vue`, `CreateRoundView.vue`, `GroupYearEndReport.vue`)  
> **Goal:** Introduce a clean two-level **Group Type + Game Format** taxonomy across TeeTimeTally so every group clearly declares whether it is a recurring **League** (`Skins`, `Scramble`, or individual `StrokePlay`) or an event-based **Tournament** (`Flighted`), wiring smart defaults for team sizes, financial rules, scorecards, and reporting.

---

## 1. Domain Taxonomy

```mermaid
flowchart TD
    G["Group"] --> L["League (Recurring Season)"]
    G --> T["Tournament (Event)"]
    L --> L1["Skins<br/>Default: 2-man · Skins + CTH + Overall"]
    L --> L2["Scramble<br/>Default: 2-man · No Skins · Top-3 Payout"]
    L --> L3["StrokePlay<br/>Default: 1-person (All for Themselves) · Top-3"]
    T --> T1["Flighted (Card 018)<br/>Default: 4-man · NCalc Flight & Payout Validator"]
```

### Valid Combinations & Smart Defaults

| `group_type` | `game_format` | Default Base Team Size (Card `019`) | Default Skins (Card `020`) | Default CTH (Card `020`) | Default Payout Split | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **`League`** | **`Skins`** *(existing default)* | `2` | On | On | `[1.00]` | Matches 100% of existing groups (e.g., Readlyn Crew) |
| **`League`** | **`Scramble`** | `2` | Off | Optional | `[0.50, 0.30, 0.20]` | Pure team scramble with Top-3 leaderboard (no skins) |
| **`League`** | **`StrokePlay`** | `1` | Off | Off | `[0.50, 0.30, 0.20]` | Individual "all for themselves", grouped under the League group |
| **`Tournament`** | **`Flighted`** *(Card `018`)* | `4` | Off | Multi-Pin | Per-Flight NCalc | Event group with organizer contact email & flighting engine |

*(All defaults can still be customized per group via the Settings Gear from Card `019` and Financial Config from Card `020`—for example, a Stroke Play league can still turn CTH or individual Skins on if they want!)*

---

## 2. Database Schema Design

100% backward-compatible—every existing group migrates to `('League', 'Skins')` and every existing round snapshots `('League', 'Skins')`:

```sql
ALTER TABLE groups
    ADD COLUMN IF NOT EXISTS group_type TEXT NOT NULL DEFAULT 'League'
        CHECK (group_type IN ('League', 'Tournament')),
    ADD COLUMN IF NOT EXISTS game_format TEXT NOT NULL DEFAULT 'Skins';

ALTER TABLE groups
    ADD CONSTRAINT chk_groups_type_format_valid CHECK (
        (group_type = 'League' AND game_format IN ('Skins', 'Scramble', 'StrokePlay'))
        OR (group_type = 'Tournament' AND game_format IN ('Flighted'))
    );

-- Snapshot format on rounds so historical rounds stay accurate even if a group updates its format later
ALTER TABLE rounds
    ADD COLUMN IF NOT EXISTS round_type TEXT NOT NULL DEFAULT 'League'
        CHECK (round_type IN ('League', 'Tournament')),
    ADD COLUMN IF NOT EXISTS game_format TEXT NOT NULL DEFAULT 'Skins';

ALTER TABLE rounds
    ADD CONSTRAINT chk_rounds_type_format_valid CHECK (
        (round_type = 'League' AND game_format IN ('Skins', 'Scramble', 'StrokePlay'))
        OR (round_type = 'Tournament' AND game_format IN ('Flighted'))
    );
```

---

## 3. How Each League Format Behaves Across the App

### 3.1 `League` $\rightarrow$ `Skins`
* Identical to today's TeeTimeTally behavior (and supports Card `017` Scramble Handicaps & Push-Down Payouts when opted in).

### 3.2 `League` $\rightarrow$ `Scramble`
* 2-person (or 3/4-person via Card `019` Settings Gear) team scramble **without** the skins game.
* Payouts go directly to Top 3 (or Top 2 / 1st) overall teams (Card `020`), with optional CTH.
* `Scorecard.vue` and `PayoutSummary.vue` stay clean and uncluttered—no skins column or rollover banner.

### 3.3 `League` $\rightarrow$ `StrokePlay` ("All for Themselves", Grouped by Group)
* **Grouping:** Golfers belong to the League group (`group_members`) just like any other league, so weekly rounds, attendance, payouts, and season leaderboards stay neatly organized under that group.
* **Round Setup (`CreateRoundView.vue`):** Base team size defaults to **`1`** (Card `019`), so selecting 12 golfers immediately creates 12 individual scorecard entries (`TeamNameOrNumber = FullName`, 1 member per `round_team`)—no manual pairing step required!
* **Scoring & Payouts:** Every golfer tracks their own 18-hole score on `Scorecard.vue` / Hole-by-Hole view (`006`), and `RoundPayoutCalculator` pays Top 3 (or configured split) individually (with optional CTH or individual Skins if enabled).
* **Year-End & Profile Reporting (`YearEndReportBuilder.cs` & Card `010`):**
  * For `StrokePlay` groups, `YearEndReportBuilder` hides team-composition awards (`BestTeamsByAvg`, `MostPlayedTeams`) and labels averages as **Individual Scoring Avg** (and Card `010` hides WOWY Partner Chemistry since there are no partners!).

### 3.4 `Tournament` $\rightarrow$ `Flighted` (Card `018`)
* Creates a Tournament event group with organizer contact email (`018`), defaults base team size to `4`, opens the NCalc Tournament Financial Validator, and uses the Flighted Leaderboard & USGA tiebreaker flow.

---

## 4. UI / UX Design (`CreateGroupView.vue` & `GroupsIndexView.vue`)

### 4.1 Two-Step Format Picker in `CreateGroupView.vue`
```text
┌────────────────────────────────────────────────────────────────────────────┐
│ Create New Group                                                           │
│                                                                            │
│ 1. Category:   [ 🏌️ League (Recurring)  |  🏆 Tournament (Event) ]         │
│                                                                            │
│ 2. Format:     (●) Skins     ( ) Scramble (Top-3)     ( ) Stroke Play      │
│                └─ Defaults: 2-man teams · Skins On · CTH On · 1st Overall  │
│                                                                            │
│ Group Name:    [ Readlyn Thursday Stroke Play                  ]           │
│ Default Course:[ Maple Hills                                 ▼ ]           │
└────────────────────────────────────────────────────────────────────────────┘
```
* Switching **Category** (`League` vs. `Tournament`) updates the available **Format** pills and immediately pre-fills `defaultTeamSize` (Card `019`) and the initial financial toggles/splits (Card `020` / `018`).
* **`GroupsIndexView.vue`:** Displays crisp format badges on each group card (`League · Skins`, `League · Scramble`, `League · Stroke Play`, `Tournament · Flighted`) with an optional filter tab (`All | Leagues | Tournaments`).

---

## 5. Acceptance Criteria
- [ ] `groups` and `rounds` enforce valid `(group_type, game_format)` pairs via SQL `CHECK` constraints and FluentValidation (`League`: `Skins | Scramble | StrokePlay`; `Tournament`: `Flighted`).
- [ ] All existing production/test groups and rounds migrate cleanly to `('League', 'Skins')` with zero behavior regression.
- [ ] `CreateGroupView.vue` provides the Category + Format picker and pre-populates smart defaults for `defaultTeamSize`, `skinsEnabled`, `cthEnabled`, and `overallPayoutSplits`.
- [ ] `StrokePlay` leagues create 1-person individual entries automatically, compute Top-3 individual payouts without CTH/Skins when disabled, and omit team-composition awards in `GroupYearEndReport.vue`.
- [ ] `Scramble` leagues run Top-3 team scrambles cleanly without skins UI clutter.
- [ ] `GroupsIndexView.vue` and `GroupDetailView.vue` clearly badge each group's type and format.
