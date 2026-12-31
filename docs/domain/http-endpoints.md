# HTTP Endpoints Registry

`Program.cs` sets `config.Endpoints.RoutePrefix = "api"`, so FastEndpoints route attributes omit `/api`. Health check is mapped directly on `app.MapGet("/health", ...)` (`AllowAnonymous`).

| Area | Endpoint File (`TeeTimeTally.API/Endpoints/`) | Purpose / AuthZ |
| :--- | :--- | :--- |
| Health | `Program.cs` (`GET /health`) | Anonymous liveness check for Railway & Docker |
| Admin | `Admin/ListAdminGolfersEndpoint.cs` | List/search golfers incl. soft-deleted (`AdminOnly`) |
| Admin | `Admin/SetGolferAdminStatusEndpoint.cs` | Toggle `is_system_admin` (`AdminOnly`) |
| Admin | `Admin/RestoreGolferEndpoint.cs` | Restore soft-deleted golfer (`AdminOnly`) |
| Courses | `Courses/CreateCourseEndpoint.cs` | Create course (`AdminOnly`) |
| Courses | `Courses/DeleteCourseEndpoint.cs` | Soft-delete course (`AdminOnly`) |
| Courses | `Courses/GetCourseByIdEndpoint.cs` | Fetch course detail (`[Authorize]`) |
| Courses | `Courses/SearchCoursesEndpoint.cs` | Search courses (`[Authorize]`) |
| Financials | `Financials/ValidateFinancialConfigurationEndpoint.cs` | Simulate `NCalcAsync` formulas for `6..30` players (`[Authorize]`) |
| Golfers | `Golfer/CreateGolferEndpoint.cs` | Create golfer (`[Authorize]`) |
| Golfers | `Golfer/DeleteGolferEndpoint.cs` | Soft-delete golfer |
| Golfers | `Golfer/GetGolferByIdEndpoint.cs` | Fetch golfer detail |
| Golfers | `Golfer/SearchGolfersEndpoint.cs` | Search golfers |
| Groups | `Groups/CreateGroupEndpoint.cs` | Create group; auto-adds creator as Scorer (`[Authorize]`) |
| Groups | `Groups/GetAllGroupsEndpoint.cs` | List authorized groups |
| Groups | `Groups/GetGroupByIdEndpoint.cs` | Group detail + members + financial config |
| Groups | `Groups/UpdateGroupEndpoint.cs` | Update group / financial config (`CanScoreGroup`) |
| Groups | `Groups/DeleteGroupEndpoint.cs` | Soft-delete group |
| Reports | `Reports/GetGroupReportYearsEndpoint.cs` | Available finalized report years for group |
| Reports | `Reports/GetGroupYearEndReportEndpoint.cs` | Yearly leaderboard & payouts (`YearEndReportBuilder`) |
| Rounds | `Rounds/StartRoundEndpoint.cs` | Start round with teams & financial snapshot (`CanScoreGroup`) |
| Rounds | `Rounds/GetAllOpenRoundsEndpoint.cs` | List open rounds visible to caller |
| Rounds | `Rounds/GetGroupRoundHistoryEndpoint.cs` | Group finalized/historical rounds |
| Rounds | `Rounds/GetRoundByIdEndpoint.cs` | Full round state, teams, scores, payouts (`CanViewGroup` or participant) |
| Rounds | `Rounds/SubmitScoresEndpoint.cs` | Upsert team hole scores (`CanScoreGroup`) |
| Rounds | `Rounds/CompleteRoundEndpoint.cs` | Finalize round & persist payouts (`CanScoreGroup`) |

> Note: Check each endpoint file for exact HTTP verb, route pattern, and FluentValidation rules before modifying contracts.
