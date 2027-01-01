---
phase: architect
step: 4_active_plan
status: complete
timestamp: 2027-01-01T16:47:00-06:00
source: .agents/plans/03_slices.md
issue: 115
slice: 1
---

## Problem Statement
Eight FluentValidation validators in `TeeTimeTally.API/Endpoints/` currently inject `NpgsqlDataSource` (and call `ValidationQueries.cs` or inline SQL) to perform existence, state-machine, and uniqueness checks before endpoint handlers execute. This creates duplicate DB round-trips, TOCTOU races, and `400` validation responses that leak entity existence/status before `CanScoreGroup` authorization checks run. Additionally, `SubmitScoresEndpoint` and `CompleteRoundEndpoint` currently check round status (`409`) before checking `CanScoreGroup` (`403`).

## Proposed Solution
1. Refactor all 8 DB-touching FluentValidation validators into **pure, parameterless input-shape validators** (removing `NpgsqlDataSource` and all async DB rules).
2. Delete `TeeTimeTally.API/Endpoints/ValidationQueries.cs`.
3. Move existence, active-status, membership, team-validity, and uniqueness checks into each endpoint handler/transaction, ensuring **authorization (`CanScoreGroup` / active profile) always runs before status (`409`) or payload-reference checks (`400`/`404`)**:
   - **Groups:**
     - `CreateGroupEndpoint`: Check `DefaultCourseId` active in DB if supplied (`400 Bad Request` if missing/deleted); keep existing `PostgresException` `23505` → `409 Conflict` handling for unique active group name.
     - `UpdateGroupEndpoint`: After `CanScoreGroup` (`403`) and group lookup (`404`), validate `DefaultCourseId` active (`400`) and `ExistingActiveFinancialConfigurationId` exists/validated/belongs to group (`400`) before updating; keep `23505` → `409 Conflict`.
     - `AddGolfersToGroupEndpoint`: After `CanScoreGroup` (`403`), check group active (`404`) and verify all distinct `GolferIds` exist and are active (`400`) before inserting.
     - `RemoveGolfersFromGroupEndpoint`: After `CanScoreGroup` (`403`), check group active (`404`) before deleting memberships.
     - `SetGroupMemberScorerStatusEndpoint`: After `CanScoreGroup` (`403`), check group active (`404`) and target golfer active (`404`) before updating `group_members` (existing `rowsAffected == 0` returns `404`).
   - **Rounds:**
     - `StartRoundEndpoint`: After `CanScoreGroup` (`403`) and group/financial-config checks (`404`/`400`), verify `CourseId` exists and is active (`400`) and all `AllParticipatingGolferIds` are active members of the group (`400`).
     - `SubmitScoresEndpoint`: After profile check (`403`) and round lookup (`404`), move `CanScoreGroup` **before** the `Finalized` (`409`) check. Inside the transaction, verify `teamsInRound` is non-empty and contains every submitted `TeamId` (returning `400` after rollback if invalid).
     - `CompleteRoundEndpoint`: After profile check (`403`) and round `FOR UPDATE` lookup (`404`), move `CanScoreGroup` **before** the `Status != "Completed"` (`409`) check. Reuse the already-loaded `participantsById` dictionary to verify `CthWinnerGolferId` is an active participant in the round (returning `400` after rollback if not).
4. Add `TeeTimeTally.Tests/PureValidatorsTests.cs` verifying that all 8 refactored validators construct parameterlessly and accurately enforce input-shape rules (empty GUIDs, hole `1..18`, score `> 0`, max lengths, duplicate items, team sizes `2..3`, minimum 6 golfers, mutual exclusion).

## Affected Documents
- None in Slice 1 (API/auth docs sync runs in Slice 5 per `03_slices.md`).

## Affected Code Files
- Delete: `TeeTimeTally.API/Endpoints/ValidationQueries.cs`
- Modify:
  - `TeeTimeTally.API/Endpoints/Groups/CreateGroupEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Groups/UpdateGroupEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Groups/GroupManagement/AddGolfersToGroupEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Groups/GroupManagement/RemoveGolfersFromGroupEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Groups/GroupManagement/SetGroupMemberScorerStatusEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/StartRoundEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/SubmitScoresEndpoint.cs`
  - `TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs`
- Add:
  - `TeeTimeTally.Tests/PureValidatorsTests.cs`

## Step-by-Step Implementation
1. Cut stacked branch `refactor/115-s1-pure-validators` from `refactor/115-architecture-improvements` (matching `origin/develop`).
2. Delete `TeeTimeTally.API/Endpoints/ValidationQueries.cs`.
3. Update the 5 Group / GroupManagement validators and handlers as specified above.
4. Update the 3 Round validators and handlers as specified above (including moving `CanScoreGroup` ahead of round-status `409` checks in `SubmitScoresEndpoint` and `CompleteRoundEndpoint`).
5. Create `TeeTimeTally.Tests/PureValidatorsTests.cs` covering all 8 parameterless validators.
6. Run `dotnet build TeeTimeTally.sln` and `dotnet test TeeTimeTally.sln` to verify zero warnings and all unit tests pass.

## Verification Strategy
- Confirm zero references to `NpgsqlDataSource` inside any `*Validator` class in `TeeTimeTally.API/`.
- Confirm `TeeTimeTally.API/Endpoints/ValidationQueries.cs` does not exist and zero references remain.
- `dotnet build TeeTimeTally.sln` passes with `0 Warning(s)` and `0 Error(s)`.
- `dotnet test TeeTimeTally.sln` passes (including all new tests in `PureValidatorsTests.cs`).
- Code review / Inspector verifies `CanScoreGroup` runs before `409` status checks in `SubmitScoresEndpoint` and `CompleteRoundEndpoint`, and before DB payload checks in all 8 endpoints.
