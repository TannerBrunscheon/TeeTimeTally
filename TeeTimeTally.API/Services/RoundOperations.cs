using System.Text.Json;
using Dapper;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Endpoints.Rounds;

namespace TeeTimeTally.API.Services;

public sealed record RoundOperationResult<T>(T? Value, IResult? Error, int StatusCode = StatusCodes.Status200OK)
{
	public bool IsSuccess => Error is null;
	public static RoundOperationResult<T> Ok(T value) => new(value, null, StatusCodes.Status200OK);
	public static RoundOperationResult<T> Created(T value) => new(value, null, StatusCodes.Status201Created);
	public static RoundOperationResult<T> Fail(IResult error) => new(default, error);
}

public sealed class RoundOperations(
	NpgsqlDataSource dataSource,
	ILogger<RoundOperations> logger)
{
	private const int DbCommandTimeoutSeconds = 60;

	private sealed record RoundBaseInfo(
		Guid RoundId, DateTime RoundDate, string Status, Guid GroupId, string GroupName,
		Guid CourseId, string CourseName, short CourseCthHoleNumber, short NumPlayers, decimal TotalPot,
		Guid FinancialConfigurationIdUsed, decimal OriginalBuyInAmount, string OriginalSkinValueFormula, string OriginalCthPayoutFormula,
		decimal PerRoundCalculatedSkinValuePerHole, decimal PerRoundCalculatedCthPayout,
		Guid? CthWinnerGolferId, decimal? FinalSkinRolloverAmount, decimal? FinalTotalSkinsPayout,
		decimal? FinalOverallWinnerPayoutAmount, DateTime? FinalizedAt, DateTime CreatedAt, DateTime UpdatedAt);

	private sealed record RoundTeamRow(Guid TeamId, string TeamNameOrNumber, bool IsOverallWinner);
	private sealed record RoundParticipantRow(Guid TeamId, Guid GolferId, string FullName);
	private sealed record RoundPayoutSummaryRow(
		Guid GolferId,
		string FullName,
		Guid TeamId,
		string TeamName,
		decimal TotalWinnings,
		decimal SkinsWinnings,
		decimal CthWinnings,
		decimal OverallWinnings);
	private sealed record GroupDataForRoundStart(Guid ActiveFinancialConfigurationId);
	private sealed record GolferDetail(Guid Id, string FullName);
	private sealed record RoundValidationInfo(Guid Id, string Status, Guid GroupId);
	private sealed record TeamInRoundInfo(Guid TeamId, string TeamNameOrNumber);
	private sealed record StoredScoreHole(Guid TeamId, short HoleNumber);
	private sealed record RoundDetailsForCompletion(
		Guid Id, Guid GroupId, Guid CourseId, Guid FinancialConfigurationId, string Status,
		short NumPlayers, decimal TotalPot, decimal CalculatedSkinValuePerHole, decimal CalculatedCthPayout);
	private sealed record TeamInfoForRound(Guid Id, string TeamNameOrNumber);
	private sealed record ParticipantInfoForRound(Guid GolferId, string FullName, Guid TeamId);
	private sealed record StoredScoreRow(Guid TeamId, short HoleNumber, short Score);
	private sealed record TeamTotalScore(Guid TeamId, string TeamNameOrNumber, int TotalScore);

	public async Task<RoundOperationResult<GetRoundByIdResponse>> GetRoundAsync(
		Guid roundId,
		CurrentGolferContext currentUserInfo,
		CancellationToken ct)
	{
		await using var connection = await dataSource.OpenConnectionAsync(ct);

		const string roundSql = @"
            SELECT
                r.id AS RoundId, r.round_date::timestamp AS RoundDate, r.status::TEXT AS Status, r.group_id AS GroupId, gr.name AS GroupName,
                r.course_id AS CourseId, c.name AS CourseName, c.cth_hole_number AS CourseCthHoleNumber,
                r.num_players AS NumPlayers, r.total_pot AS TotalPot,
                r.financial_configuration_id AS FinancialConfigurationIdUsed,
                gfc.buy_in_amount AS OriginalBuyInAmount,
                gfc.skin_value_formula AS OriginalSkinValueFormula,
                gfc.cth_payout_formula AS OriginalCthPayoutFormula,
                r.calculated_skin_value_per_hole AS PerRoundCalculatedSkinValuePerHole,
                r.calculated_cth_payout AS PerRoundCalculatedCthPayout,
                r.cth_winner_golfer_id AS CthWinnerGolferId,
                r.final_skin_rollover_amount AS FinalSkinRolloverAmount,
                r.final_total_skins_payout AS FinalTotalSkinsPayout,
                r.final_overall_winner_payout_amount AS FinalOverallWinnerPayoutAmount,
                r.finalized_at AS FinalizedAt,
                r.created_at AS CreatedAt, r.updated_at AS UpdatedAt
            FROM rounds r
            JOIN groups gr ON r.group_id = gr.id
            JOIN courses c ON r.course_id = c.id
            LEFT JOIN group_financial_configurations gfc ON r.financial_configuration_id = gfc.id
            WHERE r.id = @RoundId AND r.is_deleted = FALSE AND gr.is_deleted = FALSE;";

		var roundBaseInfo = await connection.QuerySingleOrDefaultAsync<RoundBaseInfo>(
			new CommandDefinition(roundSql, new { RoundId = roundId }, commandTimeout: DbCommandTimeoutSeconds, cancellationToken: ct));

		if (roundBaseInfo == null)
		{
			return RoundOperationResult<GetRoundByIdResponse>.Fail(TypedResults.NotFound());
		}

		bool isAuthorized = currentUserInfo.CanViewGroup(roundBaseInfo.GroupId);
		if (!isAuthorized)
		{
			isAuthorized = await connection.QuerySingleOrDefaultAsync<bool>(
				new CommandDefinition(
					"SELECT TRUE FROM round_participants WHERE round_id = @RoundId AND golfer_id = @GolferId;",
					new { RoundId = roundId, GolferId = currentUserInfo.Id },
					commandTimeout: DbCommandTimeoutSeconds,
					cancellationToken: ct));
		}

		if (!isAuthorized)
		{
			logger.LogWarning("User {Auth0UserId} (GolferId {GolferId}) is not authorized to view round {RoundId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, roundId);
			return RoundOperationResult<GetRoundByIdResponse>.Fail(
				TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to view this round.", statusCode: StatusCodes.Status403Forbidden));
		}

		const string teamsSql = @"
            SELECT id AS TeamId, team_name_or_number AS TeamNameOrNumber, is_overall_winner AS IsOverallWinner
            FROM round_teams
            WHERE round_id = @RoundId AND is_deleted = FALSE;";
		var dbTeams = (await connection.QueryAsync<RoundTeamRow>(
			new CommandDefinition(teamsSql, new { RoundId = roundId }, commandTimeout: DbCommandTimeoutSeconds, cancellationToken: ct))).ToList();

		const string participantsSql = @"
            SELECT rp.round_team_id AS TeamId, rp.golfer_id AS GolferId, g.full_name AS FullName
            FROM round_participants rp
            JOIN golfers g ON rp.golfer_id = g.id
            WHERE rp.round_id = @RoundId AND g.is_deleted = FALSE;";
		var dbParticipants = (await connection.QueryAsync<RoundParticipantRow>(
			new CommandDefinition(participantsSql, new { RoundId = roundId }, commandTimeout: DbCommandTimeoutSeconds, cancellationToken: ct))).ToList();

		var teamsInRound = dbTeams
			.Select(team => new TeamInRoundResponse(
				team.TeamId,
				team.TeamNameOrNumber,
				dbParticipants
					.Where(p => p.TeamId == team.TeamId)
					.Select(p => new GolferParticipantResponse(p.GolferId, p.FullName))
					.ToList(),
				team.IsOverallWinner))
			.ToList();

		const string scoresSql = @"
            SELECT round_team_id AS TeamId, hole_number AS HoleNumber, score AS Score, is_skin_winner AS IsSkinWinner, skin_value_won AS SkinValueWon
            FROM round_scores
            WHERE round_id = @RoundId;";
		var scores = (await connection.QueryAsync<ScoreDetailResponse>(
			new CommandDefinition(scoresSql, new { RoundId = roundId }, commandTimeout: DbCommandTimeoutSeconds, cancellationToken: ct))).ToList();

		string? cthWinnerName = null;
		if (roundBaseInfo.CthWinnerGolferId.HasValue && roundBaseInfo.CthWinnerGolferId.Value != Guid.Empty)
		{
			cthWinnerName = await connection.QuerySingleOrDefaultAsync<string>(
				new CommandDefinition(
					"SELECT full_name FROM golfers WHERE id = @GolferId AND is_deleted = FALSE;",
					new { GolferId = roundBaseInfo.CthWinnerGolferId.Value },
					commandTimeout: DbCommandTimeoutSeconds,
					cancellationToken: ct));
		}

		List<PlayerPayoutSummaryResponse>? playerPayouts = null;
		string? payoutVerificationMessage = null;

		if (roundBaseInfo.Status == "Finalized")
		{
			const string selectPayoutsSql = @"
                SELECT rps.golfer_id AS GolferId,
                       g.full_name AS FullName,
                       rps.team_id AS TeamId,
                       rt.team_name_or_number AS TeamName,
                       rps.total_winnings AS TotalWinnings,
                       rps.skins_winnings AS SkinsWinnings,
                       rps.cth_winnings AS CthWinnings,
                       rps.overall_winnings AS OverallWinnings
                FROM round_payout_summary rps
                JOIN golfers g ON rps.golfer_id = g.id
                JOIN round_teams rt ON rps.team_id = rt.id
                WHERE rps.round_id = @RoundId;";
			var payoutSummariesFromDb = await connection.QueryAsync<RoundPayoutSummaryRow>(
				new CommandDefinition(selectPayoutsSql, new { RoundId = roundId }, commandTimeout: DbCommandTimeoutSeconds, cancellationToken: ct));

			playerPayouts = payoutSummariesFromDb.Select(p =>
				new PlayerPayoutSummaryResponse(
					p.GolferId,
					p.FullName,
					p.TeamId,
					p.TeamName,
					p.TotalWinnings,
					new PlayerPayoutBreakdown(p.SkinsWinnings, p.CthWinnings, p.OverallWinnings)))
				.ToList();

			decimal totalSkins = roundBaseInfo.FinalTotalSkinsPayout ?? 0;
			decimal cthPayout = roundBaseInfo.CthWinnerGolferId.HasValue ? roundBaseInfo.PerRoundCalculatedCthPayout : 0;
			decimal overallPayout = roundBaseInfo.FinalOverallWinnerPayoutAmount ?? 0;
			decimal rollover = roundBaseInfo.FinalSkinRolloverAmount ?? 0;
			decimal totalDistributed = totalSkins + cthPayout + overallPayout + rollover;
			decimal rawRemainder = roundBaseInfo.TotalPot - totalDistributed;
			decimal roundingRemainder = rawRemainder > 0m && rawRemainder <= 0.02m * Math.Max(1, (int)roundBaseInfo.NumPlayers)
				? rawRemainder
				: 0m;
			decimal totalAccounted = totalDistributed + roundingRemainder;

			payoutVerificationMessage = BuildPayoutVerificationMessage(
				roundBaseInfo.TotalPot,
				totalSkins,
				cthPayout,
				overallPayout,
				rollover,
				roundingRemainder,
				totalAccounted,
				includeBalanceStatus: true);
		}

		var response = new GetRoundByIdResponse(
			RoundId: roundBaseInfo.RoundId,
			RoundDate: roundBaseInfo.RoundDate,
			Status: roundBaseInfo.Status,
			GroupId: roundBaseInfo.GroupId,
			GroupName: roundBaseInfo.GroupName,
			CourseId: roundBaseInfo.CourseId,
			CourseName: roundBaseInfo.CourseName,
			CourseCthHoleNumber: roundBaseInfo.CourseCthHoleNumber,
			NumPlayers: roundBaseInfo.NumPlayers,
			TotalPot: roundBaseInfo.TotalPot,
			Financials: new RoundFinancialsResponse(
				FinancialConfigurationIdUsed: roundBaseInfo.FinancialConfigurationIdUsed,
				OriginalBuyInAmount: roundBaseInfo.OriginalBuyInAmount,
				OriginalSkinValueFormula: roundBaseInfo.OriginalSkinValueFormula,
				OriginalCthPayoutFormula: roundBaseInfo.OriginalCthPayoutFormula,
				PerRoundCalculatedSkinValuePerHole: roundBaseInfo.PerRoundCalculatedSkinValuePerHole,
				PerRoundCalculatedCthPayout: roundBaseInfo.PerRoundCalculatedCthPayout),
			Teams: teamsInRound,
			Scores: scores,
			CthWinnerGolferId: roundBaseInfo.CthWinnerGolferId,
			CthWinnerGolferName: cthWinnerName,
			FinalSkinRolloverAmount: roundBaseInfo.FinalSkinRolloverAmount,
			FinalTotalSkinsPayout: roundBaseInfo.FinalTotalSkinsPayout,
			FinalOverallWinnerPayoutAmount: roundBaseInfo.FinalOverallWinnerPayoutAmount,
			FinalizedAt: roundBaseInfo.FinalizedAt,
			CreatedAt: roundBaseInfo.CreatedAt,
			UpdatedAt: roundBaseInfo.UpdatedAt,
			PlayerPayouts: playerPayouts,
			PayoutVerificationMessage: payoutVerificationMessage);

		return RoundOperationResult<GetRoundByIdResponse>.Ok(response);
	}

	public async Task<RoundOperationResult<StartRoundResponse>> StartRoundAsync(
		StartRoundRequest req,
		CurrentGolferContext currentUserInfo,
		CancellationToken ct)
	{
		if (!currentUserInfo.CanScoreGroup(req.GroupId))
		{
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to start rounds for this group.", statusCode: StatusCodes.Status403Forbidden));
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		logger.LogInformation("User {UserId} (GolferId: {GolferId}) authorized for starting round in group {GroupId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.GroupId);

		var groupData = await connection.QuerySingleOrDefaultAsync<GroupDataForRoundStart>(
			new CommandDefinition(
				"SELECT active_financial_configuration_id AS ActiveFinancialConfigurationId FROM groups WHERE id = @GroupId AND is_deleted = FALSE;",
				new { req.GroupId },
				cancellationToken: ct));

		if (groupData == null)
		{
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(title: "Not Found", detail: "Group not found or is inactive.", statusCode: StatusCodes.Status404NotFound));
		}
		if (groupData.ActiveFinancialConfigurationId == Guid.Empty)
		{
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(title: "Bad Request", detail: "The selected group does not have an active financial configuration set up.", statusCode: StatusCodes.Status400BadRequest));
		}

		var courseExists = await connection.ExecuteScalarAsync<bool>(
			new CommandDefinition(
				"SELECT EXISTS (SELECT 1 FROM courses WHERE id = @CourseId AND is_deleted = FALSE);",
				new { req.CourseId },
				cancellationToken: ct));

		if (!courseExists)
		{
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(title: "Bad Request", detail: "The specified course does not exist or is not active.", statusCode: StatusCodes.Status400BadRequest));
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
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(
					title: "Bad Request",
					detail: "One or more selected golfers are not valid, not active, or not members of this group. Please check the list.",
					statusCode: StatusCodes.Status400BadRequest));
		}

		var financialConfig = await connection.QuerySingleOrDefaultAsync<FinancialConfigurationInputDTO>(
			new CommandDefinition(
				"SELECT buy_in_amount AS BuyInAmount, skin_value_formula AS SkinValueFormula, cth_payout_formula AS CthPayoutFormula FROM group_financial_configurations WHERE id = @ConfigId AND is_deleted = FALSE AND is_validated = TRUE;",
				new { ConfigId = groupData.ActiveFinancialConfigurationId },
				cancellationToken: ct));

		if (financialConfig == null)
		{
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(title: "Configuration Error", detail: "Active financial configuration for the group is missing, not validated, or inactive.", statusCode: StatusCodes.Status500InternalServerError));
		}

		var golferDetails = (await connection.QueryAsync<GolferDetail>(
			new CommandDefinition(
				"SELECT id AS Id, full_name AS FullName FROM golfers WHERE id = ANY(@GolferIds);",
				new { GolferIds = req.AllParticipatingGolferIds },
				cancellationToken: ct))).ToDictionary(g => g.Id);

		int numPlayers = req.AllParticipatingGolferIds.Count;
		decimal totalPot = numPlayers * financialConfig.BuyInAmount;
		var formulaParams = new Dictionary<string, object> { { "roundPlayers", numPlayers } };

		var (skinEvalSuccess, skinValuePerHole) = await FinancialValidationService.EvaluateFormulaAsync(financialConfig.SkinValueFormula, formulaParams, logger);
		var (cthEvalSuccess, cthPayoutValue) = await FinancialValidationService.EvaluateFormulaAsync(financialConfig.CthPayoutFormula, formulaParams, logger);

		if (!skinEvalSuccess || !cthEvalSuccess)
		{
			return RoundOperationResult<StartRoundResponse>.Fail(
				TypedResults.Problem(title: "Configuration Error", detail: "Failed to evaluate financial formulas for the round.", statusCode: StatusCodes.Status500InternalServerError));
		}

		var roundDate = req.RoundDate ?? DateTime.UtcNow.Date;
		var teamResponses = new List<RoundTeamResponse>();

		await using var transaction = await connection.BeginTransactionAsync(ct);
		const string insertRoundSql = @"
            INSERT INTO rounds (group_id, course_id, financial_configuration_id, round_date, status, 
                                num_players, total_pot, calculated_skin_value_per_hole, calculated_cth_payout, 
                                created_by_golfer_id, is_deleted, deleted_at)
            VALUES (@GroupId, @CourseId, @FinancialConfigurationId, @RoundDate, @Status::round_status_enum, 
                    @NumPlayers, @TotalPot, @CalculatedSkinValuePerHole, @CalculatedCthPayout, 
                    @CreatedByGolferId, FALSE, NULL)
            RETURNING id, created_at;";
		var (newRoundId, createdAt) = await connection.QuerySingleAsync<(Guid, DateTime)>(
			new CommandDefinition(
				insertRoundSql,
				new
				{
					req.GroupId,
					req.CourseId,
					FinancialConfigurationId = groupData.ActiveFinancialConfigurationId,
					RoundDate = roundDate,
					Status = "SetupComplete",
					NumPlayers = numPlayers,
					TotalPot = totalPot,
					CalculatedSkinValuePerHole = skinValuePerHole,
					CalculatedCthPayout = cthPayoutValue,
					CreatedByGolferId = currentUserInfo.Id
				},
				transaction,
				cancellationToken: ct));

		foreach (var teamDef in req.Teams)
		{
			const string insertTeamSql = @"
                INSERT INTO round_teams (round_id, team_name_or_number, is_overall_winner, is_deleted, deleted_at)
                VALUES (@RoundId, @TeamNameOrNumber, FALSE, FALSE, NULL)
                RETURNING id;";
			var newTeamId = await connection.ExecuteScalarAsync<Guid>(
				new CommandDefinition(insertTeamSql, new { RoundId = newRoundId, teamDef.TeamNameOrNumber }, transaction, cancellationToken: ct));

			var teamMembersForResponse = new List<GolferBasicResponse>();
			foreach (var golferIdInTeam in teamDef.GolferIdsInTeam)
			{
				const string insertParticipantSql = @"
                    INSERT INTO round_participants (round_id, golfer_id, round_team_id, buy_in_paid)
                    VALUES (@RoundId, @GolferId, @RoundTeamId, TRUE);";
				await connection.ExecuteAsync(
					new CommandDefinition(
						insertParticipantSql,
						new { RoundId = newRoundId, GolferId = golferIdInTeam, RoundTeamId = newTeamId },
						transaction,
						cancellationToken: ct));
				teamMembersForResponse.Add(new GolferBasicResponse(
					golferIdInTeam,
					golferDetails.TryGetValue(golferIdInTeam, out var detail) ? detail.FullName : "Unknown Golfer"));
			}
			teamResponses.Add(new RoundTeamResponse(newTeamId, teamDef.TeamNameOrNumber, teamMembersForResponse));
		}

		await transaction.CommitAsync(ct);

		var response = new StartRoundResponse(
			RoundId: newRoundId,
			GroupId: req.GroupId,
			CourseId: req.CourseId,
			FinancialConfigurationIdUsed: groupData.ActiveFinancialConfigurationId,
			RoundDate: roundDate,
			Status: "SetupComplete",
			NumPlayers: numPlayers,
			TotalPot: totalPot,
			CalculatedSkinValuePerHole: skinValuePerHole,
			CalculatedCthPayout: cthPayoutValue,
			TeamsInRound: teamResponses,
			CreatedAt: createdAt);

		return RoundOperationResult<StartRoundResponse>.Created(response);
	}

	public async Task<RoundOperationResult<SubmitScoresResponse>> SubmitScoresAsync(
		SubmitScoresRequest req,
		CurrentGolferContext currentUserInfo,
		CancellationToken ct)
	{
		await using var connection = await dataSource.OpenConnectionAsync(ct);

		var roundValidationInfo = await connection.QuerySingleOrDefaultAsync<RoundValidationInfo>(
			new CommandDefinition(
				"SELECT id AS Id, status::TEXT AS Status, group_id AS GroupId FROM rounds WHERE id = @RoundId AND is_deleted = FALSE;",
				new { req.RoundId },
				cancellationToken: ct));

		if (roundValidationInfo == null)
		{
			return RoundOperationResult<SubmitScoresResponse>.Fail(TypedResults.NotFound());
		}

		// Check authorization BEFORE round status to prevent leaking status to unauthorized callers.
		if (!currentUserInfo.CanScoreGroup(roundValidationInfo.GroupId))
		{
			return RoundOperationResult<SubmitScoresResponse>.Fail(
				TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to submit scores for this round.", statusCode: StatusCodes.Status403Forbidden));
		}

		if (roundValidationInfo.Status != "SetupComplete" && roundValidationInfo.Status != "InProgress" && roundValidationInfo.Status != "Completed")
		{
			return RoundOperationResult<SubmitScoresResponse>.Fail(
				TypedResults.Problem(title: "Conflict", detail: $"Scores cannot be submitted for a round in status '{roundValidationInfo.Status}'.", statusCode: StatusCodes.Status409Conflict));
		}

		logger.LogInformation("User {Auth0UserId} (GolferId: {GolferId}) authorized to submit scores for round {RoundId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.RoundId);

		string newRoundStatus = roundValidationInfo.Status;

		await using var transaction = await connection.BeginTransactionAsync(ct);
		var teamsInRound = (await connection.QueryAsync<TeamInRoundInfo>(
			new CommandDefinition(
				"SELECT id AS TeamId, team_name_or_number AS TeamNameOrNumber FROM round_teams WHERE round_id = @RoundId AND is_deleted = FALSE;",
				new { req.RoundId },
				transaction,
				cancellationToken: ct))).ToList();

		if (teamsInRound.Count == 0)
		{
			await transaction.RollbackAsync(ct);
			return RoundOperationResult<SubmitScoresResponse>.Fail(
				TypedResults.Problem(title: "Bad Request", detail: "No teams found for the specified round, cannot submit scores.", statusCode: StatusCodes.Status400BadRequest));
		}

		var validTeamIds = teamsInRound.Select(t => t.TeamId).ToHashSet();
		var invalidTeamId = req.ScoresToSubmit.Select(s => s.TeamId).FirstOrDefault(id => !validTeamIds.Contains(id));
		if (invalidTeamId != Guid.Empty)
		{
			await transaction.RollbackAsync(ct);
			return RoundOperationResult<SubmitScoresResponse>.Fail(
				TypedResults.Problem(title: "Bad Request", detail: $"Team ID '{invalidTeamId}' in scores list is not a valid team for round '{req.RoundId}'.", statusCode: StatusCodes.Status400BadRequest));
		}

		const string upsertScoreSql = @"
            INSERT INTO round_scores (round_id, round_team_id, hole_number, score, entered_at, is_skin_winner, skin_value_won)
            SELECT @RoundId,
                   t.team_id,
                   t.hole_number::smallint,
                   t.score::smallint,
                   NOW(),
                   FALSE,
                   0.00
            FROM UNNEST(@TeamIds, @HoleNumbers, @Scores) AS t(team_id, hole_number, score)
            ON CONFLICT (round_team_id, hole_number)
            DO UPDATE SET
                score = EXCLUDED.score,
                entered_at = NOW(),
                is_skin_winner = FALSE,
                skin_value_won = 0.00;";

		var scoresProcessedCount = await connection.ExecuteAsync(
			new CommandDefinition(
				upsertScoreSql,
				new
				{
					req.RoundId,
					TeamIds = req.ScoresToSubmit.Select(s => s.TeamId).ToArray(),
					HoleNumbers = req.ScoresToSubmit.Select(s => s.HoleNumber).ToArray(),
					Scores = req.ScoresToSubmit.Select(s => s.Score).ToArray()
				},
				transaction,
				cancellationToken: ct));

		if (roundValidationInfo.Status == "SetupComplete")
		{
			await connection.ExecuteAsync(
				new CommandDefinition(
					"UPDATE rounds SET status = 'InProgress' WHERE id = @RoundId;",
					new { req.RoundId },
					transaction,
					cancellationToken: ct));
			newRoundStatus = "InProgress";
			logger.LogInformation("Round {RoundId} status updated to InProgress on first score submission.", req.RoundId);
		}

		await connection.ExecuteAsync(
			new CommandDefinition(
				"UPDATE rounds SET updated_at = NOW() WHERE id = @RoundId;",
				new { req.RoundId },
				transaction,
				cancellationToken: ct));

		var allScoresFromDb = (await connection.QueryAsync<StoredScoreHole>(
			new CommandDefinition(
				"SELECT round_team_id AS TeamId, hole_number AS HoleNumber FROM round_scores WHERE round_id = @RoundId;",
				new { req.RoundId },
				transaction,
				cancellationToken: ct))).ToList();

		var scoresGroupedByTeam = allScoresFromDb
			.GroupBy(s => s.TeamId)
			.ToDictionary(g => g.Key, g => g.Select(s => s.HoleNumber).ToHashSet());

		bool allTeamsComplete = teamsInRound.All(team =>
			scoresGroupedByTeam.TryGetValue(team.TeamId, out var holesScored) && holesScored.Count == 18);

		if (allTeamsComplete && roundValidationInfo.Status != "Completed" && roundValidationInfo.Status != "Finalized")
		{
			const string updateStatusToCompletedSql = @"
                UPDATE rounds SET status = 'Completed', updated_at = NOW() 
                WHERE id = @RoundId AND status <> 'Completed' AND status <> 'Finalized';";
			await connection.ExecuteAsync(
				new CommandDefinition(updateStatusToCompletedSql, new { req.RoundId }, transaction, cancellationToken: ct));
			newRoundStatus = "Completed";
			logger.LogInformation("All scores entered for round {RoundId}. Status updated to 'Completed'.", req.RoundId);
		}

		await transaction.CommitAsync(ct);

		var response = new SubmitScoresResponse(
			Message: $"{scoresProcessedCount} score(s) processed successfully for round {req.RoundId}. Round status: {newRoundStatus}.",
			RoundId: req.RoundId,
			ScoresProcessedSuccessfully: scoresProcessedCount,
			RoundStatusAfterSubmit: newRoundStatus);

		return RoundOperationResult<SubmitScoresResponse>.Ok(response);
	}

	public async Task<RoundOperationResult<CompleteRoundResponse>> CompleteRoundAsync(
		CompleteRoundRequest req,
		CurrentGolferContext currentUserInfo,
		CancellationToken ct)
	{
		await using var connection = await dataSource.OpenConnectionAsync(ct);
		await using var finalizationTransaction = await connection.BeginTransactionAsync(ct);
		bool transactionCommitted = false;

		try
		{
			var roundDetails = await connection.QuerySingleOrDefaultAsync<RoundDetailsForCompletion>(
				new CommandDefinition(@"
                SELECT r.id AS Id, r.group_id AS GroupId, r.course_id AS CourseId, r.financial_configuration_id AS FinancialConfigurationId,
                       r.status::TEXT AS Status, r.num_players AS NumPlayers, r.total_pot AS TotalPot,
                       r.calculated_skin_value_per_hole AS CalculatedSkinValuePerHole, r.calculated_cth_payout AS CalculatedCthPayout
                FROM rounds r
                WHERE r.id = @RoundId AND r.is_deleted = FALSE
                FOR UPDATE;",
					new { req.RoundId },
					finalizationTransaction,
					cancellationToken: ct));

			if (roundDetails == null)
			{
				await finalizationTransaction.RollbackAsync(ct);
				return RoundOperationResult<CompleteRoundResponse>.Fail(TypedResults.NotFound());
			}

			// Check authorization BEFORE round status to prevent leaking status to unauthorized callers.
			if (!currentUserInfo.CanScoreGroup(roundDetails.GroupId))
			{
				await finalizationTransaction.RollbackAsync(ct);
				return RoundOperationResult<CompleteRoundResponse>.Fail(
					TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to complete this round.", statusCode: StatusCodes.Status403Forbidden));
			}

			if (roundDetails.Status != "Completed")
			{
				logger.LogWarning("Attempt to finalize round {RoundId} which is not in 'Completed' status. Current status: {Status}", req.RoundId, roundDetails.Status);
				await finalizationTransaction.RollbackAsync(ct);
				return RoundOperationResult<CompleteRoundResponse>.Fail(
					TypedResults.Problem(title: "Conflict", detail: $"Round must be in 'Completed' status to be finalized. Current status: {roundDetails.Status}.", statusCode: StatusCodes.Status409Conflict));
			}

			var teamsInRoundData = (await connection.QueryAsync<TeamInfoForRound>(
				new CommandDefinition(
					"SELECT id AS Id, team_name_or_number AS TeamNameOrNumber FROM round_teams WHERE round_id = @RoundId AND is_deleted = FALSE;",
					new { req.RoundId },
					finalizationTransaction,
					cancellationToken: ct))).ToList();
			var teamsInRound = teamsInRoundData.ToDictionary(t => t.Id);

			var participants = (await connection.QueryAsync<ParticipantInfoForRound>(
				new CommandDefinition(
					"SELECT rp.golfer_id AS GolferId, g.full_name AS FullName, rp.round_team_id AS TeamId FROM round_participants rp JOIN golfers g ON rp.golfer_id = g.id WHERE rp.round_id = @RoundId AND g.is_deleted = FALSE;",
					new { req.RoundId },
					finalizationTransaction,
					cancellationToken: ct))).ToList();
			var participantsById = participants.ToDictionary(p => p.GolferId);

			if (!participantsById.ContainsKey(req.CthWinnerGolferId))
			{
				await finalizationTransaction.RollbackAsync(ct);
				return RoundOperationResult<CompleteRoundResponse>.Fail(
					TypedResults.Problem(title: "Bad Request", detail: "CTH winner is not a valid participant in this round.", statusCode: StatusCodes.Status400BadRequest));
			}

			var allScoresFromDb = (await connection.QueryAsync<StoredScoreRow>(
				new CommandDefinition(
					"SELECT round_team_id AS TeamId, hole_number AS HoleNumber, score AS Score FROM round_scores WHERE round_id = @RoundId;",
					new { req.RoundId },
					finalizationTransaction,
					cancellationToken: ct))).ToList();

			var teamTotalScores = allScoresFromDb
				.GroupBy(s => s.TeamId)
				.Select(g => new TeamTotalScore(
					TeamId: g.Key,
					TeamNameOrNumber: teamsInRound.TryGetValue(g.Key, out var teamInfo) ? teamInfo.TeamNameOrNumber : "Unknown Team",
					TotalScore: g.Sum(s => s.Score)))
				.OrderBy(ts => ts.TotalScore)
				.ToList();

			List<Guid> actualOverallWinnerTeamIds = [];

			if (req.OverallWinnerTeamIdOverride.HasValue)
			{
				var overrideTeamId = req.OverallWinnerTeamIdOverride.Value;
				if (!teamsInRound.ContainsKey(overrideTeamId))
				{
					await finalizationTransaction.RollbackAsync(ct);
					return RoundOperationResult<CompleteRoundResponse>.Fail(
						TypedResults.Problem(title: "Bad Request", detail: $"Provided OverallWinnerTeamIdOverride '{overrideTeamId}' is not a valid team in this round.", statusCode: StatusCodes.Status400BadRequest));
				}
				var lowestScore = teamTotalScores.FirstOrDefault()?.TotalScore;
				if (lowestScore == null || !teamTotalScores.Any(t => t.TeamId == overrideTeamId && t.TotalScore == lowestScore))
				{
					await finalizationTransaction.RollbackAsync(ct);
					return RoundOperationResult<CompleteRoundResponse>.Fail(
						TypedResults.Problem(title: "Bad Request", detail: "Override winner did not have the lowest score.", statusCode: StatusCodes.Status400BadRequest));
				}
				actualOverallWinnerTeamIds.Add(overrideTeamId);
			}
			else
			{
				var lowestScore = teamTotalScores.FirstOrDefault()?.TotalScore;
				if (lowestScore is null)
				{
					await finalizationTransaction.RollbackAsync(ct);
					return RoundOperationResult<CompleteRoundResponse>.Fail(
						TypedResults.Problem(title: "Bad Request", detail: "No scores found for this round.", statusCode: StatusCodes.Status400BadRequest));
				}
				var tiedTeams = teamTotalScores.Where(ts => ts.TotalScore == lowestScore.Value).ToList();

				if (tiedTeams.Count > 1)
				{
					var tiedTeamInfos = tiedTeams.Select(t => new TiedOverallWinnerInfo(t.TeamId, t.TeamNameOrNumber)).ToList();
					var problemDetails = new ValidationProblemDetails(new Dictionary<string, string[]>())
					{
						Title = "Overall Winner Tie",
						Detail = "Multiple teams are tied for the lowest score. An 'OverallWinnerTeamIdOverride' must be provided to finalize the round.",
						Status = StatusCodes.Status409Conflict,
						Extensions = { { "tiedTeams", tiedTeamInfos } }
					};
					await finalizationTransaction.RollbackAsync(ct);
					return RoundOperationResult<CompleteRoundResponse>.Fail(TypedResults.Problem(problemDetails));
				}
				actualOverallWinnerTeamIds.Add(tiedTeams.First().TeamId);
			}

			var calc = RoundPayoutCalculator.Calculate(
				totalPot: roundDetails.TotalPot,
				calculatedSkinValuePerHole: roundDetails.CalculatedSkinValuePerHole,
				calculatedCthPayout: roundDetails.CalculatedCthPayout,
				cthWinnerGolferId: req.CthWinnerGolferId,
				teams: teamsInRoundData.Select(t => new PayoutTeamInput(t.Id, t.TeamNameOrNumber)).ToList(),
				participants: participants.Select(p => new PayoutParticipantInput(p.GolferId, p.FullName, p.TeamId)).ToList(),
				scores: allScoresFromDb.Select(s => new PayoutScoreInput(s.TeamId, s.HoleNumber, s.Score)).ToList(),
				overallWinnerTeamIds: actualOverallWinnerTeamIds);

			foreach (var skin in calc.SkinPayouts)
			{
				await connection.ExecuteAsync(
					new CommandDefinition(
						"UPDATE round_scores SET is_skin_winner = TRUE, skin_value_won = @Amount WHERE round_id = @RoundId AND round_team_id = @TeamId AND hole_number = @HoleNumber;",
						new { Amount = skin.AmountWon, req.RoundId, skin.TeamId, skin.HoleNumber },
						finalizationTransaction,
						cancellationToken: ct));
			}

			foreach (var winner in calc.OverallWinnerPayouts)
			{
				await connection.ExecuteAsync(
					new CommandDefinition(
						"UPDATE round_teams SET is_overall_winner = TRUE WHERE id = @TeamId AND round_id = @RoundId;",
						new { winner.TeamId, req.RoundId },
						finalizationTransaction,
						cancellationToken: ct));
			}

			const string insertPayoutSummarySql = @"
                INSERT INTO round_payout_summary (
                    round_id, golfer_id, team_id,
                    total_winnings, skins_winnings, cth_winnings, overall_winnings,
                    breakdown, calculated_at)
                VALUES (
                    @RoundId, @GolferId, @TeamId,
                    @TotalWinnings, @SkinsWinnings, @CthWinnings, @OverallWinnings,
                    @Breakdown::jsonb, NOW());";
			foreach (var participant in participants)
			{
				var breakdown = calc.PerPlayerBreakdowns[participant.GolferId];
				var totalWinnings = calc.PerPlayerTotalWinnings[participant.GolferId];
				await connection.ExecuteAsync(
					new CommandDefinition(
						insertPayoutSummarySql,
						new
						{
							req.RoundId,
							participant.GolferId,
							participant.TeamId,
							TotalWinnings = totalWinnings,
							SkinsWinnings = Math.Round(breakdown.SkinsWinnings, 2),
							CthWinnings = Math.Round(breakdown.CthWinnings, 2),
							OverallWinnings = Math.Round(breakdown.OverallWinnings, 2),
							Breakdown = JsonSerializer.Serialize(breakdown)
						},
						finalizationTransaction,
						cancellationToken: ct));
			}

			const string updateRoundToFinalizedSql = @"
                UPDATE rounds SET status = 'Finalized'::round_status_enum, cth_winner_golfer_id = @CthWinnerGolferId, final_skin_rollover_amount = @FinalSkinRolloverAmount, final_total_skins_payout = @FinalTotalSkinsPayout, final_overall_winner_payout_amount = @FinalOverallWinnerPayoutAmount, finalized_at = NOW()
                WHERE id = @RoundId AND status = 'Completed'::round_status_enum;";
			var rowsAffected = await connection.ExecuteAsync(
				new CommandDefinition(
					updateRoundToFinalizedSql,
					new
					{
						req.CthWinnerGolferId,
						calc.FinalSkinRolloverAmount,
						FinalTotalSkinsPayout = calc.TotalSkinsPaidOut,
						FinalOverallWinnerPayoutAmount = calc.TotalOverallWinnerPayoutPaid,
						req.RoundId
					},
					finalizationTransaction,
					cancellationToken: ct));

			if (rowsAffected == 0)
			{
				await finalizationTransaction.RollbackAsync(ct);
				return RoundOperationResult<CompleteRoundResponse>.Fail(
					TypedResults.Problem(title: "Conflict", detail: "Round could not be finalized because its status changed concurrently.", statusCode: StatusCodes.Status409Conflict));
			}

			await finalizationTransaction.CommitAsync(ct);
			transactionCommitted = true;

			const string selectPayoutsSql = @"
                SELECT golfer_id AS GolferId,
                       total_winnings AS TotalWinnings,
                       skins_winnings AS SkinsWinnings,
                       cth_winnings AS CthWinnings,
                       overall_winnings AS OverallWinnings
                FROM round_payout_summary
                WHERE round_id = @RoundId;";
			var payoutSummariesFromDb = await connection.QueryAsync<(Guid GolferId, decimal TotalWinnings, decimal SkinsWinnings, decimal CthWinnings, decimal OverallWinnings)>(
				new CommandDefinition(selectPayoutsSql, new { req.RoundId }, cancellationToken: ct));

			var playerPayouts = payoutSummariesFromDb.Select(p =>
			{
				var breakdown = new PlayerPayoutBreakdown(p.SkinsWinnings, p.CthWinnings, p.OverallWinnings);
				var participant = participantsById[p.GolferId];
				var team = teamsInRound[participant.TeamId];
				return new PlayerPayoutSummaryResponse(p.GolferId, participant.FullName, team.Id, team.TeamNameOrNumber, p.TotalWinnings, breakdown);
			}).ToList();

			decimal totalDistributed = calc.TotalSkinsPaidOut + calc.ActualCthPaidOut + calc.TotalOverallWinnerPayoutPaid + calc.FinalSkinRolloverAmount + calc.RoundingRemainder;
			string verificationMessage = BuildPayoutVerificationMessage(
				roundDetails.TotalPot,
				calc.TotalSkinsPaidOut,
				calc.ActualCthPaidOut,
				calc.TotalOverallWinnerPayoutPaid,
				calc.FinalSkinRolloverAmount,
				calc.RoundingRemainder,
				totalDistributed,
				includeBalanceStatus: false);

			var finalResponse = new CompleteRoundResponse(
				req.RoundId,
				"Finalized",
				roundDetails.TotalPot,
				calc.SkinPayouts,
				calc.TotalSkinsPaidOut,
				calc.FinalSkinRolloverAmount,
				calc.CthPayout,
				calc.OverallWinnerPayouts,
				calc.TotalOverallWinnerPayoutPaid,
				playerPayouts,
				verificationMessage);
			return RoundOperationResult<CompleteRoundResponse>.Ok(finalResponse);
		}
		catch (Exception ex)
		{
			if (!transactionCommitted)
			{
				await finalizationTransaction.RollbackAsync(ct);
			}
			logger.LogError(ex, "Error during finalization phase of completing round {RoundId}", req.RoundId);
			return RoundOperationResult<CompleteRoundResponse>.Fail(
				TypedResults.Problem(title: "Internal Server Error", detail: "An unexpected error occurred while finalizing the round and calculating payouts.", statusCode: StatusCodes.Status500InternalServerError));
		}
	}

	private static string BuildPayoutVerificationMessage(
		decimal totalPot,
		decimal totalSkins,
		decimal cthPayout,
		decimal overallPayout,
		decimal rollover,
		decimal roundingRemainder,
		decimal totalAccounted,
		bool includeBalanceStatus)
	{
		string remainderSegment = roundingRemainder > 0m ? $" + Rounding Remainder ({roundingRemainder:C2})" : string.Empty;
		string msg = $"Verification: Total Pot ({totalPot:C2}). Distributed: Skins ({totalSkins:C2}) + CTH ({cthPayout:C2}) + Overall Winners ({overallPayout:C2}) + Rollover ({rollover:C2}){remainderSegment} = {totalAccounted:C2}.";
		if (includeBalanceStatus)
		{
			msg += Math.Abs(totalAccounted - totalPot) > 0.01m
				? " DISCREPANCY DETECTED!"
				: " BALANCED.";
		}
		return msg;
	}
}
