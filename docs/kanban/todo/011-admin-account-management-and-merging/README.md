# Proposal 06 — Admin Account Management: Edit Profiles & Merge Duplicate Golfers

> **Status:** Proposed  
> **Scope:** `TeeTimeTally.API` (`Endpoints/Admin/*`), `TeeTimeTally.Web` (`AdminDashboardView.vue`, `src/api/admin.ts`, `src/models/golfer.ts`)  
> **Database Impact:** Zero schema migrations required; operates transactionally across existing tables (`golfers`, `group_members`, `rounds`, `round_participants`, `round_payout_summary`, `courses`, `groups`).

---

## 1. Problem & Real-World Motivation

Today, `/admin` ([AdminDashboardView.vue](../../../../TeeTimeTally.Web/src/views/Admin/AdminDashboardView.vue)) only lets System Admins toggle `is_system_admin` and soft-delete/restore golfers. There is no way to:
1. **Fix typos in a golfer's name or email** (e.g., a scorer creates an unlinked golfer with a misspelled name or wrong email so their Auth0 login doesn't auto-link).
2. **Merge duplicate golfer records** (for example, when a scorer added someone as an unlinked guest twice, or added them with a different email before they signed up with Auth0—like the duplicate `Barry Wittenburg` record observed in production).

---

## 2. Business Rules (Strict Safety Guardrails)

### 2.1 Editing Name & Email (`PUT /api/admin/golfers/{Id:guid}`)
| Field | Unlinked Golfer (`auth0_user_id IS NULL`) | Linked Golfer (`auth0_user_id IS NOT NULL`) |
| :--- | :---: | :---: |
| **`fullName`** | **Editable** (required, non-empty) | **Editable** (required, non-empty) |
| **`email`** | **Editable** (nullable/optional; when non-empty, validated email format + unique among active golfers) | **Locked / Read-Only** *(cannot change email once linked to an Auth0 account; API compares trimmed, case-insensitive values and rejects changes with `400 Bad Request`)* |

### 2.2 Merging Two Golfer Accounts (`POST /api/admin/golfers/{SourceId:guid}/merge`)
A merge transfers **all historical rounds, payouts, CTH wins, group memberships, and creator references** from **`Source` (the duplicate)** into **`Target` (the survivor)**, and then **deletes `Source`**.

| Source (`merged away`) | Target (`kept`) | Allowed? | Notes |
| :---: | :---: | :---: | :--- |
| **Unlinked** | **Unlinked** | **Yes** | Consolidates two pre-signup/scorer-created records into one unlinked record |
| **Unlinked** | **Linked** | **Yes** | Attaches an unlinked duplicate's round/group history onto an existing Auth0-linked golfer |
| **Linked** | **Unlinked** | **No (`400`)** | **Forbidden:** a Linked account (`auth0_user_id IS NOT NULL`) can never be merged/deleted |
| **Linked** | **Linked** | **No (`400`)** | **Forbidden:** a Linked account (`auth0_user_id IS NOT NULL`) can never be merged/deleted |

Additional merge guards:
* **`SourceId != TargetId`** (`400 Bad Request`).
* **Existence & Active Check:** Both `Source` and `Target` must exist (`404 Not Found` if missing) and have `is_deleted = FALSE` (`400 Bad Request` if soft-deleted), preventing an active golfer from being merged into a soft-deleted `Target`.
* **Same-Round Collision Check:** If both `Source` and `Target` appear in `round_participants` (`PRIMARY KEY (round_id, golfer_id)`) or `round_payout_summary` (`UNIQUE (round_id, golfer_id)`) for the same `round_id`, the endpoint rejects with **`409 Conflict`** listing the conflicting round date/course (and also maps Postgres `23505` to `409 Conflict`) so nothing is silently overwritten.

---

## 3. Transactional Merge Algorithm (`V1__init.sql` Foreign Keys)

Every foreign key referencing `golfers(id)` in [V1__init.sql](../../../../TeeTimeTally.Database/migrations/V1__init.sql) is updated inside a single PostgreSQL transaction:

```sql
-- 1. Guard: lock both golfer rows in deterministic order (ORDER BY id FOR UPDATE) to avoid deadlocks;
--    verify both rows exist and is_deleted = FALSE; verify source.auth0_user_id IS NULL;
--    verify no shared round_id in round_participants or round_payout_summary.

-- 2. Merge group memberships (preserve Scorer status if either row was a scorer)
INSERT INTO group_members (group_id, golfer_id, is_scorer, joined_at)
SELECT group_id, @TargetId, is_scorer, joined_at
FROM group_members
WHERE golfer_id = @SourceId
ON CONFLICT (group_id, golfer_id)
DO UPDATE SET is_scorer = group_members.is_scorer OR EXCLUDED.is_scorer;

DELETE FROM group_members WHERE golfer_id = @SourceId;

-- 3. Reassign round participation & payout history
UPDATE round_participants SET golfer_id = @TargetId WHERE golfer_id = @SourceId;
UPDATE round_payout_summary SET golfer_id = @TargetId WHERE golfer_id = @SourceId;

-- 4. Reassign CTH wins & creator audit FKs
UPDATE rounds   SET cth_winner_golfer_id = @TargetId WHERE cth_winner_golfer_id = @SourceId;
UPDATE rounds   SET created_by_golfer_id = @TargetId WHERE created_by_golfer_id = @SourceId;
UPDATE groups   SET created_by_golfer_id = @TargetId WHERE created_by_golfer_id = @SourceId;
UPDATE courses  SET created_by_golfer_id = @TargetId WHERE created_by_golfer_id = @SourceId;

-- 5. Delete the merged source golfer (all references have been transferred)
DELETE FROM golfers WHERE id = @SourceId;
```

*(Note: Hard-deleting `Source` after transferring every FK keeps the golfer directory free of empty "Deactivated" duplicate rows. An `ILogger` audit entry records the Admin's ID, `SourceId`, `SourceEmail`, and `TargetId`.)*

---

## 4. UI / UX in `AdminDashboardView.vue`

### 4.1 Per-Row Actions in the Golfers Table
Add two clean actions alongside **Make Admin / Demote** and **Deactivate / Restore**:
* **`Edit` button** (always available for active golfers):
  * Opens an **Edit Golfer Modal**:
    * **Full Name:** text input.
    * **Email:** editable text input when `golfer.auth0UserId === null`; disabled/read-only input with helper note `"Email is managed by Auth0 for linked accounts."` when `golfer.auth0UserId !== null`.
* **`Merge` button** (shown **only** when `golfer.auth0UserId === null` — unlinked accounts only!):
  * Opens a **Merge Golfer Modal** where `golfer` is the **Source (will be deleted)**:
    * Displays a clear summary of `Source` (`fullName`, `email`, `groupCount` groups).
    * Searchable/selectable dropdown for **Target Account (kept)** listing all other active golfers (`Linked` and `Unlinked`, clearly labeled).
    * Red confirmation callout: *"All rounds, payouts, CTH wins, and group memberships from **<Source>** will be moved to **<Target>**, and **<Source>** will be permanently deleted."*
    * Optional: Show a count preview (`N rounds · M groups will transfer`) before confirming.

---

## 5. Backend (`TeeTimeTally.API`) Endpoints

*(Note: `Program.cs` sets `config.Endpoints.RoutePrefix = "api"`, so FastEndpoints route attributes omit `/api`—e.g., `"/admin/golfers/{Id:guid}"` and `"/admin/golfers/{SourceId:guid}/merge"`.)*

1. **`PUT /api/admin/golfers/{Id:guid}` (`UpdateAdminGolferEndpoint.cs`, `[HttpPut("/admin/golfers/{Id:guid}")]`, `[Authorize(Policy = AuthPolicies.AdminOnly)]`):**
   * Request: `{ string FullName, string? Email }`
   * Filters `WHERE id = @Id AND is_deleted = FALSE` (`404 Not Found` for missing or soft-deleted golfers, matching `SetGolferAdminStatusEndpoint.cs`).
   * Validates `FullName` non-empty; allows `Email = null`/empty for unlinked golfers (normalizing empty/whitespace to `NULL`, otherwise validating email format); rejects email changes if `auth0_user_id IS NOT NULL` using trimmed, case-insensitive comparison; and handles unique email conflicts (`23505` $\rightarrow$ `409 Conflict`).
   * Returns updated `AdminGolferItemResponse` (mapped to `AdminGolferItem` in `TeeTimeTally.Web/src/models/golfer.ts`).
2. **`POST /api/admin/golfers/{SourceId:guid}/merge` (`MergeGolfersEndpoint.cs`, `[HttpPost("/admin/golfers/{SourceId:guid}/merge")]`, `[Authorize(Policy = AuthPolicies.AdminOnly)]`):**
   * Request: `{ Guid TargetGolferId }`
   * Runs the transactional merge above inside `await using var tx = await connection.BeginTransactionAsync(ct)` (catching `23505` $\rightarrow$ `409 Conflict`) and returns `{ TargetGolferId, RoundsTransferred, GroupsMerged, CthWinsTransferred }`.

---

## 6. Acceptance Criteria
- [ ] System Admins can edit `fullName` for any golfer and `email` for **unlinked** golfers (`auth0_user_id IS NULL`).
- [ ] Linked golfers (`auth0_user_id IS NOT NULL`) have `email` locked in the UI and rejected by the API if modified.
- [ ] System Admins can merge an **unlinked** golfer into either another **unlinked** golfer or a **linked** golfer.
- [ ] **Linked** golfers cannot be selected as the merge source (button hidden in UI, rejected with `400` in API).
- [ ] Merging transfers all `group_members` (preserving `is_scorer`), `round_participants`, `round_payout_summary`, `cth_winner_golfer_id`, and `created_by_golfer_id` references atomically, then deletes the merged source row.
- [ ] Attempting to merge two golfers who both played in the same round returns `409 Conflict` and rolls back cleanly.
- [ ] Integration / unit tests cover unlinked $\rightarrow$ unlinked, unlinked $\rightarrow$ linked, blocked linked-source merge, blocked email edit on linked golfer, and same-round collision rollback.
