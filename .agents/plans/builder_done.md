---
phase: builder
step: builder
status: complete
timestamp: 2027-01-01T16:48:30-06:00
source: .agents/plans/active_plan.md
slice: 1
---

## Files Touched
- Deleted `TeeTimeTally.API/Endpoints/ValidationQueries.cs`
- `TeeTimeTally.API/Endpoints/Groups/CreateGroupEndpoint.cs`: Removed DB rules from `CreateGroupRequestValidator`; added active-course DB check in handler before transaction.
- `TeeTimeTally.API/Endpoints/Groups/UpdateGroupEndpoint.cs`: Removed DB rules from `UpdateGroupRequestValidator`; added active-course and validated-financial-config checks after `CanScoreGroup` (`403`) and group lookup (`404`).
- `TeeTimeTally.API/Endpoints/Groups/GroupManagement/AddGolfersToGroupEndpoint.cs`: Removed DB rules from validator; added group-active (`404`) and golfers-active (`400`) checks after `CanScoreGroup` (`403`).
- `TeeTimeTally.API/Endpoints/Groups/GroupManagement/RemoveGolfersFromGroupEndpoint.cs`: Removed DB rules from validator; added group-active (`404`) check after `CanScoreGroup` (`403`).
- `TeeTimeTally.API/Endpoints/Groups/GroupManagement/SetGroupMemberScorerStatusEndpoint.cs`: Removed DB rules from validator; added group-active (`404`) and golfer-active (`404`) checks after `CanScoreGroup` (`403`); kept `rowsAffected == 0` → `404`.
- `TeeTimeTally.API/Endpoints/Rounds/StartRoundEndpoint.cs`: Removed DB rules from validator; added active-course (`400`) and active-member (`400`) checks after `CanScoreGroup` (`403`) and group/config checks.
- `TeeTimeTally.API/Endpoints/Rounds/SubmitScoresEndpoint.cs`: Removed DB rules from validator; moved `CanScoreGroup` (`403`) before status `409` check; validated teams in round inside transaction (`400`) and reused `teamsInRound` for completeness check.
- `TeeTimeTally.API/Endpoints/Rounds/CompleteRoundEndpoint.cs`: Removed DB rules from validator; moved `CanScoreGroup` (`403`) before status `409` check; reused `participantsById` to verify `CthWinnerGolferId` (`400`).
- Added `TeeTimeTally.Tests/PureValidatorsTests.cs` (10 unit tests covering all 8 parameterless validators).

## Plan Adherence
- All `active_plan.md` items implemented? Yes.

## Notes for TDD
- `PureValidatorsTests.cs` covers parameterless instantiation and shape rules for all 8 refactored validators.
- All 49 tests pass (`dotnet test TeeTimeTally.sln --no-build`), `0 Warning(s)`, `0 Error(s)`.
