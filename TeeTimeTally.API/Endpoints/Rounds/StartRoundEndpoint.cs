using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Rounds;


// --- DTOs for this endpoint ---

public class TeamDefinitionRequest
{
	public string TeamNameOrNumber { get; set; } = string.Empty;
	public List<Guid> GolferIdsInTeam { get; set; } = new();
}

public class StartRoundRequest
{
	[FromRoute]
	public Guid GroupId { get; set; }

	public Guid CourseId { get; set; }
	public List<Guid> AllParticipatingGolferIds { get; set; } = new(); // Flat list for easy validation
	public List<TeamDefinitionRequest> Teams { get; set; } = new();
	public DateTime? RoundDate { get; set; } // Optional, defaults to today
}

// --- Response DTOs ---
// For co-location:

public record FinancialConfigurationInputDTO(
	decimal BuyInAmount,
	string SkinValueFormula,
	string CthPayoutFormula
);

public record GolferBasicResponse(Guid GolferId, string FullName);

public record RoundTeamResponse(
	Guid TeamId,
	string TeamNameOrNumber,
	List<GolferBasicResponse> Members
);

public record StartRoundResponse(
	Guid RoundId,
	Guid GroupId,
	Guid CourseId,
	Guid FinancialConfigurationIdUsed, // The ID of the group_financial_configurations record used
	DateTime RoundDate,
	string Status, // From round_status_enum e.g., "SetupComplete"
	int NumPlayers,
	decimal TotalPot,
	decimal CalculatedSkinValuePerHole,
	decimal CalculatedCthPayout,
	List<RoundTeamResponse> TeamsInRound,
	DateTime CreatedAt
);

// Helper for fetching group's active financial config ID and golfer names
file record GroupDataForRoundStart(Guid ActiveFinancialConfigurationId); // Added GroupId as 'Id'
file record GolferDetail(Guid Id, string FullName); // For fetching golfer names


[FastEndpoints.HttpPost("/groups/{GroupId:guid}/rounds"), Authorize]
public class StartRoundEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<StartRoundEndpoint> logger) : Endpoint<StartRoundRequest, StartRoundResponse>
{
	public override async Task HandleAsync(StartRoundRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null || !currentUserInfo.CanScoreGroup(req.GroupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to start rounds for this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		logger.LogInformation("User {UserId} (GolferId: {GolferId}) authorized for starting round in group {GroupId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.GroupId);

		// Fetch Group's Active Financial Config
		var groupData = await connection.QuerySingleOrDefaultAsync<GroupDataForRoundStart>(
			"SELECT active_financial_configuration_id AS ActiveFinancialConfigurationId FROM groups WHERE id = @GroupId AND is_deleted = FALSE;",
			new { req.GroupId });

		if (groupData == null)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Not Found", detail: "Group not found or is inactive.", statusCode: StatusCodes.Status404NotFound));
			return;
		}
		if (groupData.ActiveFinancialConfigurationId == Guid.Empty)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Bad Request", detail: "The selected group does not have an active financial configuration set up.", statusCode: StatusCodes.Status400BadRequest));
			return;
		}

		var courseExists = await connection.ExecuteScalarAsync<bool>(
			new CommandDefinition(
				"SELECT EXISTS (SELECT 1 FROM courses WHERE id = @CourseId AND is_deleted = FALSE);",
				new { req.CourseId },
				cancellationToken: ct));

		if (!courseExists)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Bad Request",
				detail: "The specified course does not exist or is not active.",
				statusCode: StatusCodes.Status400BadRequest));
			return;
		}

		var distinctGolferIds = req.AllParticipatingGolferIds.Distinct().ToList();
		var validMemberCount = await connection.ExecuteScalarAsync<int>(
			new CommandDefinition(@"
                SELECT COUNT(DISTINCT g.id)
                FROM golfers g
                INNER JOIN group_members gm ON g.id = gm.golfer_id
                WHERE g.id = ANY(@GolferIds) AND g.is_deleted = FALSE AND gm.group_id = @GroupId;",
				new { GolferIds = distinctGolferIds, req.GroupId },
				cancellationToken: ct));

		if (validMemberCount != distinctGolferIds.Count)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Bad Request",
				detail: "One or more selected golfers are not valid, not active, or not members of this group. Please check the list.",
				statusCode: StatusCodes.Status400BadRequest));
			return;
		}

		// Re-using FinancialConfigurationInputDTO for fetching here, as it matches the structure needed for evaluation.
		var financialConfig = await connection.QuerySingleOrDefaultAsync<FinancialConfigurationInputDTO>(
			"SELECT buy_in_amount AS BuyInAmount, skin_value_formula AS SkinValueFormula, cth_payout_formula AS CthPayoutFormula FROM group_financial_configurations WHERE id = @ConfigId AND is_deleted = FALSE AND is_validated = TRUE;",
			new { ConfigId = groupData.ActiveFinancialConfigurationId });

		if (financialConfig == null)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Configuration Error", detail: "Active financial configuration for the group is missing, not validated, or inactive.", statusCode: StatusCodes.Status500InternalServerError));
			return;
		}

		// Fetch golfer names for response construction
		var golferDetails = (await connection.QueryAsync<GolferDetail>(
			"SELECT id AS Id, full_name AS FullName FROM golfers WHERE id = ANY(@GolferIds);",
			new { GolferIds = req.AllParticipatingGolferIds })).ToDictionary(g => g.Id);

		int numPlayers = req.AllParticipatingGolferIds.Count;
		decimal totalPot = numPlayers * financialConfig.BuyInAmount;
		var formulaParams = new Dictionary<string, object> { { "roundPlayers", numPlayers } };

		var (skinEvalSuccess, skinValuePerHole) = await FinancialValidationService.EvaluateFormulaAsync(financialConfig.SkinValueFormula, formulaParams, logger);
		var (cthEvalSuccess, cthPayoutValue) = await FinancialValidationService.EvaluateFormulaAsync(financialConfig.CthPayoutFormula, formulaParams, logger);

		if (!skinEvalSuccess || !cthEvalSuccess)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Configuration Error", detail: "Failed to evaluate financial formulas for the round.", statusCode: StatusCodes.Status500InternalServerError));
			return;
		}

		Guid newRoundId;
		DateTime createdAt;
		var teamResponses = new List<RoundTeamResponse>();

		await using var transaction = await connection.BeginTransactionAsync(ct);
		try
		{
			// 1. Create Round
			const string insertRoundSql = @"
                INSERT INTO rounds (group_id, course_id, financial_configuration_id, round_date, status, 
                                    num_players, total_pot, calculated_skin_value_per_hole, calculated_cth_payout, 
                                    created_by_golfer_id, is_deleted, deleted_at)
                VALUES (@GroupId, @CourseId, @FinancialConfigurationId, @RoundDate, @Status::round_status_enum, 
                        @NumPlayers, @TotalPot, @CalculatedSkinValuePerHole, @CalculatedCthPayout, 
                        @CreatedByGolferId, FALSE, NULL)
                RETURNING id, created_at;";
			(newRoundId, createdAt) = await connection.QuerySingleAsync<(Guid, DateTime)>(insertRoundSql, new
			{
				req.GroupId,
				req.CourseId,
				FinancialConfigurationId = groupData.ActiveFinancialConfigurationId,
				RoundDate = req.RoundDate ?? DateTime.UtcNow.Date,
				Status = "SetupComplete",
				NumPlayers = numPlayers,
				TotalPot = totalPot,
				CalculatedSkinValuePerHole = skinValuePerHole,
				CalculatedCthPayout = cthPayoutValue,
				CreatedByGolferId = currentUserInfo.Id
			}, transaction);

			// 2. Create Teams and Participants
			foreach (var teamDef in req.Teams)
			{
				const string insertTeamSql = @"
                    INSERT INTO round_teams (round_id, team_name_or_number, is_overall_winner, is_deleted, deleted_at)
                    VALUES (@RoundId, @TeamNameOrNumber, FALSE, FALSE, NULL)
                    RETURNING id;";
				var newTeamId = await connection.ExecuteScalarAsync<Guid>(insertTeamSql, new
				{
					RoundId = newRoundId,
					teamDef.TeamNameOrNumber
				}, transaction);

				var teamMembersForResponse = new List<GolferBasicResponse>();
				foreach (var golferIdInTeam in teamDef.GolferIdsInTeam)
				{
					const string insertParticipantSql = @"
                        INSERT INTO round_participants (round_id, golfer_id, round_team_id, buy_in_paid)
                        VALUES (@RoundId, @GolferId, @RoundTeamId, TRUE);";
					await connection.ExecuteAsync(insertParticipantSql, new
					{
						RoundId = newRoundId,
						GolferId = golferIdInTeam,
						RoundTeamId = newTeamId
					}, transaction);
					teamMembersForResponse.Add(new GolferBasicResponse(golferIdInTeam, golferDetails.TryGetValue(golferIdInTeam, out var detail) ? detail.FullName : "Unknown Golfer"));
				}
				teamResponses.Add(new RoundTeamResponse(newTeamId, teamDef.TeamNameOrNumber, teamMembersForResponse));
			}

			await transaction.CommitAsync(ct);
		}
		catch (Exception ex)
		{
			await transaction.RollbackAsync(ct);
			logger.LogError(ex, "Error during database transaction for starting round in group {GroupId}.", req.GroupId);
			var errorProblem = TypedResults.Problem(title: "Database Error", detail: "An error occurred while saving round details.", statusCode: StatusCodes.Status500InternalServerError);
			await Send.ResultAsync(errorProblem);
			return;
		}


		var response = new StartRoundResponse(
			RoundId: newRoundId,
			GroupId: req.GroupId,
			CourseId: req.CourseId,
			FinancialConfigurationIdUsed: groupData.ActiveFinancialConfigurationId,
			RoundDate: req.RoundDate ?? DateTime.UtcNow.Date,
			Status: "SetupComplete",
			NumPlayers: numPlayers,
			TotalPot: totalPot,
			CalculatedSkinValuePerHole: skinValuePerHole,
			CalculatedCthPayout: cthPayoutValue,
			TeamsInRound: teamResponses,
			CreatedAt: createdAt
		);

		await Send.ResponseAsync(response, StatusCodes.Status201Created, ct);
	}
}

public class StartRoundRequestValidator : Validator<StartRoundRequest>
{
	public StartRoundRequestValidator()
	{
		RuleFor(x => x.GroupId)
			.NotEmpty().WithMessage("GroupId is required.");

		RuleFor(x => x.CourseId)
			.NotEmpty().WithMessage("CourseId is required.");

		RuleFor(x => x.AllParticipatingGolferIds)
			.NotEmpty().WithMessage("At least one golfer must be selected.")
			.Must(ids => ids.Count >= 6).WithMessage("A minimum of 6 golfers are required for a round (REQ-RS-008).")
			.Must(ids => ids.Distinct().Count() == ids.Count).WithMessage("Golfer list contains duplicates.");

		RuleForEach(x => x.AllParticipatingGolferIds)
			.NotEmpty().WithMessage("Each participating golfer ID must be a valid non-empty GUID.");

		RuleFor(x => x.Teams)
			.NotEmpty().WithMessage("Team definitions are required.")
			.Must((req, teams) =>
			{
				var allGolfersInTeamsFlattened = teams.SelectMany(t => t.GolferIdsInTeam).ToList();
				if (allGolfersInTeamsFlattened.Count != req.AllParticipatingGolferIds.Count) return false;
				if (allGolfersInTeamsFlattened.Distinct().Count() != allGolfersInTeamsFlattened.Count) return false;
				return new HashSet<Guid>(req.AllParticipatingGolferIds).SetEquals(new HashSet<Guid>(allGolfersInTeamsFlattened));
			}).WithMessage("Mismatch between all participating golfers and golfers assigned to teams, or duplicate assignments. Ensure every selected golfer is in exactly one team.");

		RuleForEach(x => x.Teams).ChildRules(team =>
		{
			team.RuleFor(t => t.TeamNameOrNumber)
				.NotEmpty().WithMessage("Team name or number cannot be empty.");
			team.RuleFor(t => t.GolferIdsInTeam)
				.NotEmpty().WithMessage(t => $"Team '{t.TeamNameOrNumber}' must have golfers.")
				.Must(ids => ids.Count >= 2 && ids.Count <= 3)
				.WithMessage(t => $"Team '{t.TeamNameOrNumber}' has an invalid size ({t.GolferIdsInTeam.Count}). Teams must have 2 or 3 players.");
		});
	}
}