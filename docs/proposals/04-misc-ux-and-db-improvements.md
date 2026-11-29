# Proposal 04 — Miscellaneous Quick-Win UX & Database Improvements

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.Web` (`CreateRoundView.vue`, `GroupDetailView.vue`), `TeeTimeTally.Database` (Foreign Key B-Tree Indexes)  
> **Goal:** Eliminate repetitive clicks when starting a round from a group page and add standard foreign-key indexes to keep Postgres queries fast as season history grows.

---

## 1. "Start Round for This Group" Shortcut (`?groupId=<id>`)

### Current Friction
When a scorer is looking at a group page ([GroupDetailView.vue](../../TeeTimeTally.Web/src/views/Groups/GroupDetailView.vue)) and clicks **Start New Round**, the app navigates to `/rounds/new` ([CreateRoundView.vue](../../TeeTimeTally.Web/src/views/Rounds/CreateRoundView.vue)) with an empty group dropdown—forcing them to re-select the group they were just viewing. Even worse, if a scorer only scores for **one** group, they still have to open the dropdown and pick that single group every time.

### Proposed Fix
1. **Pass `query: { groupId: group.id }` from `GroupDetailView.vue`:**
   ```html
   <RouterLink
     v-if="canScoreGroup"
     :to="{ name: 'create-round', query: { groupId: group.id } }"
     class="btn btn-primary rounded-pill"
   >
     <i class="bi bi-play-circle-fill me-1"></i>Start New Round
   </RouterLink>
   ```
2. **Pre-select in `CreateRoundView.vue` `onMounted`:**
   * Read `route.query.groupId`. If it matches one of `scorableGroups.value`, set `selectedGroupId.value = queryGroupId` immediately.
   * Otherwise, if `scorableGroups.value.length === 1`, automatically select that single group (`selectedGroupId.value = scorableGroups.value[0].id`).
   * Because `watch(selectedGroupId)` already sets `selectedCourseId` to `group.defaultCourseId` and loads `groupMembers`, the scorer lands directly on **Step 3: Select Players** with the group and default course already filled in!

---

## 2. Player Selection Ergonomics ("Select All" / "Clear All")

### Current Friction
In Step 3 of [CreateRoundView.vue](../../TeeTimeTally.Web/src/views/Rounds/CreateRoundView.vue#L253-L282), a group with 14 regulars has to tick 12–14 checkboxes individually every week.

### Proposed Fix
Add **Select All** and **Clear** buttons right in the Step 3 sub-header (or card header) alongside the existing **Add Members** button:

```ts
function selectAllMembers() {
  selectedGolferIds.value = groupMembers.value.map((m) => m.golferId);
}

function clearSelectedMembers() {
  selectedGolferIds.value = [];
}
```

```html
<div class="d-flex justify-content-between align-items-center mb-3">
  <span class="small text-muted">Select at least 6 golfers participating in today's round.</span>
  <div class="btn-group btn-group-sm">
    <button
      type="button"
      class="btn btn-outline-primary"
      :disabled="selectedGolferIds.length === groupMembers.length"
      @click="selectAllMembers"
    >
      Select All ({{ groupMembers.length }})
    </button>
    <button
      type="button"
      class="btn btn-outline-secondary"
      :disabled="selectedGolferIds.length === 0"
      @click="clearSelectedMembers"
    >
      Clear
    </button>
  </div>
</div>
```

---

## 3. One-Tap "Randomize Teams" (Auto-Prepare + Shuffle)

### Current Friction
In Step 4 of [CreateRoundView.vue](../../TeeTimeTally.Web/src/views/Rounds/CreateRoundView.vue#L284-L317), the **Randomize Teams** button is hidden (`v-if="teams.length > 0"`) until the scorer first clicks **Prepare Team Slots**. In 95% of rounds, the scorer just wants random pairings and has to click **Prepare Team Slots** $\rightarrow$ **Randomize Teams** as a two-step ceremony.

### Proposed Fix
1. Always show **Randomize Teams** alongside **Prepare Manual Slots** (enabled whenever `selectedGolferIds.length >= 6`).
2. Update `randomizeTeams()` so that if `teams.value.length === 0` (or the current slot count doesn't match `selectedGolferIds.length`), it automatically calls `prepareTeamSlots()` first and then shuffles the selected golfers using an unbiased Fisher–Yates shuffle:

```ts
function randomizeTeams() {
  if (selectedGolferIds.value.length < 6) return;

  const currentSlotCount = teams.value.reduce((sum, t) => sum + t.golferIdsInTeam.length, 0);
  if (teams.value.length === 0 || currentSlotCount !== selectedGolferIds.value.length) {
    prepareTeamSlots();
  }
  if (teams.value.length === 0) return;

  // Fisher-Yates shuffle
  const shuffled = [...selectedGolferIds.value];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  let idx = 0;
  teams.value = teams.value.map((team) => ({
    ...team,
    golferIdsInTeam: team.golferIdsInTeam.map(() => shuffled[idx++] ?? ''),
  }));
}
```

---

## 4. Database Foreign-Key Indexes (Flyway Migration)

### Current Gap
PostgreSQL automatically creates B-tree indexes on `PRIMARY KEY` and `UNIQUE` constraints, but **does not** automatically index foreign-key columns. In [V1__init.sql](../../TeeTimeTally.Database/migrations/V1__init.sql):
* `rounds` has no index on `(group_id, status, round_date DESC)`.
* `round_teams` has no index on `(round_id)`.
* `round_participants` has no index on `(round_id)` or `(golfer_id)`.
* `round_scores` has a unique constraint on `(round_team_id, hole_number)`, but no index on `(round_id)`—which is the filter column used by `GetRoundByIdEndpoint`, `CompleteRoundEndpoint`, and `ReportService` (`WHERE round_id = ANY(@RoundIds)`).
* `round_payout_summary` has a unique constraint on `(round_id, golfer_id)`, which covers `round_id` lookups, and `group_members` has `PRIMARY KEY (group_id, golfer_id)`, which covers `group_id` but not `WHERE golfer_id = @GolferId` (used on every authenticated request in `CurrentGolferService`).

### Proposed Migration
Add these B-tree indexes via Flyway (`V4` or combined with Proposal 03):

```sql
CREATE INDEX IF NOT EXISTS idx_group_members_golfer_id
    ON group_members (golfer_id);

CREATE INDEX IF NOT EXISTS idx_rounds_group_status_date
    ON rounds (group_id, status, round_date DESC)
    WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_round_teams_round_id
    ON round_teams (round_id)
    WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_round_participants_round_id
    ON round_participants (round_id);

CREATE INDEX IF NOT EXISTS idx_round_participants_golfer_id
    ON round_participants (golfer_id);

CREATE INDEX IF NOT EXISTS idx_round_scores_round_id
    ON round_scores (round_id);
```

---

## 5. Acceptance Criteria
- [ ] Clicking **Start New Round** from a group page opens `/rounds/new?groupId=<id>` with the group and its default course pre-selected.
- [ ] If a user is only a scorer for 1 group, `/rounds/new` auto-selects that group even without `?groupId`.
- [ ] Step 3 provides **Select All** and **Clear** buttons for group members.
- [ ] Clicking **Randomize Teams** works in a single tap without clicking **Prepare Team Slots** first, using a Fisher–Yates shuffle.
- [ ] Flyway migration applies all 6 foreign-key B-tree indexes cleanly with `IF NOT EXISTS`.
