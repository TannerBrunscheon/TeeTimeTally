# Proposal 02 — Live Skins Preview & Carryover Tracker

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.Web` (`src/lib/skins.ts`, `Scorecard.vue`, `RoundOverviewView.vue`) + optional shared unit tests  
> **Backend Impact:** Zero database schema changes required; mirrors the exact finalization algorithm in `CompleteRoundEndpoint.cs`.

---

## 1. Problem & Goal

Today, skins are only calculated on the backend when a round is transitioned from `Completed` $\rightarrow$ `Finalized` in [CompleteRoundEndpoint.cs](../../../../TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs#L194-L270).
* While a round is **`InProgress`** or **`Completed`**, the scorecard already has `round.scores` and `round.financials.perRoundCalculatedSkinValuePerHole`, yet it gives zero visual feedback on:
  * Which holes have been won outright (and by which team).
  * Which holes tied and pushed skins into a carryover pot.
  * How much money is currently riding on the next hole.
  * Each team's projected skins count and dollar winnings so far.

By running the exact same 18-hole carry-over calculation client-side against `localScores` in `Scorecard.vue`, players and scorers get a **real-time skins leaderboard and cell highlighting** that updates the instant a score is typed.

---

## 2. Skins Rules Reference (Matching `CompleteRoundEndpoint.cs`)

From [CompleteRoundEndpoint.cs](../../../../TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs#L194-L270):
1. Each hole `1..18` adds `skinValuePerHole` (`round.financials.perRoundCalculatedSkinValuePerHole`) to `currentSkinPot`.
2. A hole is **evaluated** only when **every team in the round** has a score (`> 0`) entered for that hole.
3. On an evaluated hole:
   * Let `minScore = min(teamScoresOnHole)`.
   * **Outright Winner (`1` team has `minScore`):** That team wins `currentSkinPot` (which equals `(1 + carriedOverHoles) * skinValuePerHole`), and `currentSkinPot` resets to `$0.00`.
   * **Tie (`> 1` teams share `minScore`):** No team wins the hole; `currentSkinPot` carries forward to the next hole.
4. Any unclaimed `currentSkinPot` remaining after Hole 18 (or after the last completed hole) is the **Active Carryover / Projected Rollover**.

```mermaid
flowchart LR
    H["Hole h (All Teams Scored)"] --> Check{"Single team with minScore?"}
    Check -- "Yes (Outright)" --> Win["Team wins currentSkinPot (1 + carry holes)<br/>Reset currentSkinPot = $0"]
    Check -- "No (Tied Low)" --> Carry["Push currentSkinPot to Hole h+1"]
```

---

## 3. Visual Design on the Scorecard

### 3.1 Spreadsheet Scorecard View
* **Winning Hole Cell:** Even before finalization, any cell that currently holds an outright skin win is highlighted with the Masters Gold `.skin-winner` cell class (with a small `$amount` tooltip or badge if it swept a carryover pot).
* **Tied Hole Column Header:** Holes that are fully scored and tied show a subtle push dot (`•`) in the column header so players can trace the carryover chain at a glance.

### 3.2 Live Skins Status Strip (Below or Above Scorecard)
A compact, Augusta-styled status bar attached to `Scorecard.vue`:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ 🏆 Live Skins Tracker (Thru 11 Holes)       Next Hole Pot: $6.00 (3 Skins) │
│ ────────────────────────────────────────────────────────────────────────── │
│ • Team 2 (Cara & Dan):  2 skins ($8.00) — Holes 3, 7 (3x)                  │
│ • Team 1 (Alice & Bob): 1 skin  ($2.00) — Hole 1                           │
│ • Team 3 (Fred & Grace): 0 skins ($0.00)                                   │
└────────────────────────────────────────────────────────────────────────────┘
```

* When **Carryover > 1 skin** is active going into the next hole, the right side highlights in Masters Gold: **`Riding on Hole 12: $6.00 (3 Skins)`** (or after Hole 18: **`Projected Unclaimed Rollover: $6.00`**).
* In **Hole-by-Hole mode** (Proposal 01), each hole header directly shows **`Pot on This Hole: $4.00 (2 Skins)`** and badges the winning team row (`🏆 Skin Winner · $4.00`) as soon as all teams on that hole have scores entered.

---

## 4. Technical Implementation Plan

### 4.1 Pure Helper Module: `TeeTimeTally.Web/src/lib/skins.ts`
Create a pure, dependency-free function so it works identically for live unsubmitted `localScores` and saved `round.scores`:

```ts
export interface HoleSkinState {
  holeNumber: number;
  isComplete: boolean;
  potOnHole: number;
  skinsCountOnHole: number;
  winningTeamId: string | null; // null if incomplete or tied
  isCarryoverWin: boolean;
  lowScore: number | null;
}

export interface TeamLiveSkinSummary {
  teamId: string;
  teamName: string;
  skinsWonCount: number;     // Number of skins (including carryover skins swept)
  holesWon: number[];        // Which hole numbers they won outright
  totalSkinsWinnings: number;
}

export interface LiveSkinsPreview {
  holes: Record<number, HoleSkinState>;
  teamSummaries: TeamLiveSkinSummary[];
  completedHolesCount: number;
  activeCarryoverHoles: number;
  activeCarryoverAmount: number;
  nextHolePot: number;
}
```

### 4.2 Wiring into `Scorecard.vue`
* Compute `liveSkins = computed(() => calculateLiveSkins(props.round.teams, localScores.value, props.round.financials.perRoundCalculatedSkinValuePerHole))`.
* Replace the existing `isSkinWinner(teamId, hole)` helper (which currently only checks `props.round.scores` after backend finalization) with:
  * If `props.round.status === 'Finalized'`, use the persisted `props.round.scores` flags.
  * Otherwise, use `liveSkins.value.holes[holeNumber]?.winningTeamId === teamId` so skin winners light up immediately during live scoring!

---

## 5. Acceptance Criteria
- [ ] Entering scores for all teams on a hole immediately highlights the sole low-scoring team's cell in Masters Gold without waiting for round finalization.
- [ ] If two or more teams tie for low score on Hole `h`, no cell is highlighted on Hole `h`, and Hole `h + 1` displays an accumulated pot of `2x skinValuePerHole`.
- [ ] The Live Skins Status strip accurately shows each team's projected skin winnings, holes won, and the current carryover pot riding on the next hole.
- [ ] Once a round is `Finalized`, the scorecard and `PayoutSummary.vue` match the live preview numbers to the cent.
