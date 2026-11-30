# Proposal 01 — Optional Hole-by-Hole Live Scoring View

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.Web` (`Scorecard.vue` — zero backend or database changes required)  
> **Default Behavior:** Always opens in the existing **Spreadsheet Scorecard** view; users can manually toggle to **Hole-by-Hole Live** view at any time.

---

## 1. Problem & Goal

Today, [Scorecard.vue](../../../../TeeTimeTally.Web/src/views/Rounds/Scorecard.vue) renders a single 22-column wide table (`Team`, `Holes 1–9`, `Out`, `Holes 10–18`, `In`, `Total`).
* **At the clubhouse / after the round:** Scorers entering a full paper card love the spreadsheet layout because they can tab rapidly across all 18 holes.
* **Out on the course (phone or tablet):** Scrolling horizontally across 22 columns and tapping small `<input type="number">` cells in bright sunlight is awkward. At the same time, groups using an **iPad / tablet in the cart** need the Hole-by-Hole view to use the wider screen effectively rather than stretching narrow phone rows edge-to-edge.

### Core Design Rules
1. **Default to Spreadsheet Entry:** `Scorecard.vue` **must** always default to `'spreadsheet'` mode so existing scorers have zero disruption to their current workflow.
2. **Manual Mode Switcher:** Add a segmented pill toggle in the Scorecard `.card-header` (`Spreadsheet` | `Hole-by-Hole`) so a scorer can explicitly switch views whenever they want.
3. **Shared Reactive State:** Both views bind to the exact same `localScores` and `dirtyScores` state in `Scorecard.vue`—switching back and forth never loses unsaved edits.
4. **Responsive Phone & Tablet Layout:** Optimized for one-handed phone use (`< 768px`) *and* cart-mounted / tabletop tablet use (`>= 768px`, `md`/`lg` breakpoints).
5. **Dual Team Scope (`All Teams` vs. `My Team`):** Inside Hole-by-Hole mode, a golfer who is playing in the round can toggle between **`My Team`** (only the team containing the logged-in user, `currentUser.profile?.id`) and **`All Teams`** (every team in the round). If the logged-in user is not a participant in the round (e.g., a non-playing Scorer/Admin), only `All Teams` is shown.

---

## 2. User Experience & Wireframe

```text
┌──────────────────────────────────────────────────────────────────────┐
│ ▦ Scorecard                         [ ▦ Spreadsheet | ⛳ Hole-by-Hole ] │
├──────────────────────────────────────────────────────────────────────┤
│  [1] [2] [3] [4] [5] [6] [7*] [8] [9] [10] [11] [12] ... [18]        │
│                                                                      │
│  ◀ Prev Hole    HOLE 7 (CTH 🎯)    [ My Team | All Teams ]  Next ▶   │
│  ──────────────────────────────────────────────────────────────────  │
│  Team 1 (Alice & Bob)                          Thru 6: 23            │
│                                            [ − ]  [  4  ]  [ + ]     │
│  ──────────────────────────────────────────────────────────────────  │
│  Team 2 (Cara & Dan)                           Thru 6: 24            │
│                                            [ − ]  [  3  ]  [ + ]     │
│  ──────────────────────────────────────────────────────────────────  │
│  Team 3 (Fred & Grace)                         Thru 6: 25            │
│                                            [ − ]  [  4  ]  [ + ]     │
│                                                                      │
│  [ 💾 Save Scores ]                        [ 💾 Save & Next Hole ▶ ] │
└──────────────────────────────────────────────────────────────────────┘
```

### Key UX Details
* **Initial Active Hole Selection:** When the user switches to `Hole-by-Hole` mode, automatically jump to the **first incomplete hole** (the lowest hole number `1..18` where at least one team has no score yet), or `Hole 1` if all 18 holes are already filled.
* **1–18 Hole Strip:** Compact horizontal pill bar at the top of the card:
  * **Complete hole** (all teams have a score): Augusta green tint (`#d1fae5`).
  * **Active hole:** Masters Gold (`--masters-gold`) with dark ink text.
  * **CTH Contest Hole** (`hole === round.courseCthHoleNumber`): Displays a bullseye/flag indicator (`🎯 CTH Hole`) in the hole banner so players remember to measure Closest to the Hole!
* **Fast Touch Controls per Team:**
  * Shows the team name, player names (`Alice & Bob`), and their running total (`Thru N: <strokes>`).
  * Large `44x44px` `−` and `+` stepper buttons flanking the numeric input:
    * If a team's score on the current hole is empty (`null`), tapping `+` or `−` initializes it to **`4`** (standard par) so most holes take 1–2 taps.
* **Responsive Mobile & Tablet Grid (`row-cols-1 row-cols-md-2`):**
  * **Phone (`< 768px`):** Single-column stacked team cards with full-width `− [ score ] +` controls, and a compact horizontally scrollable `1–18` hole strip.
  * **Tablet (`>= 768px`, portrait & landscape):** Automatically switches to a **2-column team card grid** (`row-cols-1 row-cols-md-2 g-3`) so 4–8 teams fit on a single screen without scrolling, and wraps the `1–18` hole strip cleanly into two balanced 9-hole rows (`Front 9: 1–9` and `Back 9: 10–18`) with `44x44px` minimum touch targets throughout.
* **"All Teams" vs. "My Team" Scope Toggle:**
  * Uses `useCurrentUserStore().profile?.id` to find `myTeam = props.round.teams.find(t => t.members.some(m => m.golferId === myGolferId))`.
  * When `myTeam` exists, a **`[ My Team | All Teams ]`** toggle lets a playing scorer focus solely on their own team on their phone (`1` card, zero scrolling) or flip to **`All Teams`** to enter/review everyone's scores.
  * When `My Team` is active, the `1–18` hole completion tinting (green) reflects whether **your team** has a score on each hole, and **Save & Next Hole** works identically for your team's dirty scores.
  * *(Note: Write permissions remain unchanged—`readonly` is still governed by `currentUser.isScorerFor(round.groupId)`.)*
* **"Save & Next Hole" Workflow:**
  * Tapping **Save & Next Hole ▶** saves any dirty scores via the existing `POST /api/rounds/{roundId}/scores` endpoint and advances `activeHole` to `min(18, activeHole + 1)`.

---

## 3. Technical Implementation Plan

### 3.1 State Additions in `Scorecard.vue`
No new API endpoints or database columns are needed. Inside [Scorecard.vue](../../../../TeeTimeTally.Web/src/views/Rounds/Scorecard.vue):

```ts
type ScoringViewMode = 'spreadsheet' | 'hole-by-hole';
type HoleTeamScope = 'all' | 'my-team';

const currentUser = useCurrentUserStore();
const viewMode = ref<ScoringViewMode>('spreadsheet'); // Always defaults to spreadsheet
const teamScope = ref<HoleTeamScope>('all');
const activeHole = ref<number>(1);

const myTeam = computed(() => {
  const myId = currentUser.profile?.id;
  if (!myId) return null;
  return props.round.teams.find((t) => t.members.some((m) => m.golferId === myId)) ?? null;
});

const visibleTeamsInHoleView = computed(() =>
  teamScope.value === 'my-team' && myTeam.value ? [myTeam.value] : props.round.teams,
);

function findFirstIncompleteHole(): number {
  const teamsToCheck = visibleTeamsInHoleView.value;
  for (let h = 1; h <= 18; h++) {
    const allTeamsScored = teamsToCheck.every(
      (t) => (localScores.value[t.teamId]?.[h] ?? 0) > 0,
    );
    if (!allTeamsScored) return h;
  }
  return 1;
}

function switchViewMode(mode: ScoringViewMode) {
  if (mode === 'hole-by-hole' && viewMode.value !== 'hole-by-hole') {
    activeHole.value = findFirstIncompleteHole();
  }
  viewMode.value = mode;
}

function stepScore(teamId: string, holeNumber: number, delta: -1 | 1) {
  if (props.readonly) return;
  const current = localScores.value[teamId]?.[holeNumber];
  const next = current === null || current === undefined ? 4 : Math.max(1, current + delta);
  setTeamHoleScore(teamId, holeNumber, next);
}
```

### 3.2 Refactoring `onScoreInput`
* Extract a shared helper `setTeamHoleScore(teamId: string, holeNumber: number, score: number | null)` used by both the spreadsheet `<input>` handler and the Hole-by-Hole `+`/`−` stepper buttons so `dirtyScores` tracking stays identical across both modes.

---

## 4. Acceptance Criteria
- [ ] Opening any round (`SetupComplete`, `InProgress`, `Completed`, `Finalized`) defaults to the **Spreadsheet** view.
- [ ] Clicking **Hole-by-Hole** in the Scorecard header switches to the single-hole view and selects the first incomplete hole.
- [ ] Editing a score in Hole-by-Hole view and switching back to Spreadsheet view immediately reflects the edited value and dirty indicator.
- [ ] Tapping `+` or `−` on an empty hole score initializes the score to `4`, and subsequent taps increment/decrement (clamped to `1..20`).
- [ ] The CTH hole (`round.courseCthHoleNumber`) displays a prominent **CTH Contest Hole** callout when viewed in Hole-by-Hole mode.
- [ ] Layout adapts cleanly across both phone (`1-column` stacked cards, scrollable hole strip) and tablet (`2-column` team grid, `Front 9 / Back 9` wrapped hole pills, `>= 44x44px` touch targets).
- [ ] Playing participants see a **`[ My Team | All Teams ]`** toggle in Hole-by-Hole mode; **`My Team`** filters to the logged-in golfer's team (`currentUser.profile?.id`), while **`All Teams`** shows every team.
- [ ] Read-only viewers (`readonly === true` or `Finalized`) can also toggle between Spreadsheet and Hole-by-Hole view with inputs/steppers disabled.
