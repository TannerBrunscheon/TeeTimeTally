using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using System.Text.Json;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Rounds;

// --- DTOs for this endpoint ---

public class CompleteRoundRequest
{
	[FromRoute]
	public Guid RoundId { get; set; }
	public Guid CthWinnerGolferId { get; set; }
	public Guid? OverallWinnerTeamIdOverride { get; set; }
}

// --- Response DTOs ---
public record SkinPayoutDetailResponse(Guid TeamId, string TeamName, short HoleNumber, decimal AmountWon, bool IsCarryOverWin);
public record CthPayoutDetailResponse(Guid WinningGolferId, string WinningGolferName, Guid WinningTeamId, string WinningTeamName, decimal Amount);
public record OverallWinnerPayoutResponse(Guid TeamId, string TeamName, decimal Amount);
public record TiedOverallWinnerInfo(Guid TeamId, string TeamNameOrNumber);

public record PlayerPayoutSummaryResponse(
	Guid GolferId,
	string FullName,
	Guid TeamId,
	string TeamName,
	decimal TotalWinnings,
	PlayerPayoutBreakdown Breakdown
);

public record PlayerPayoutBreakdown(
	decimal SkinsWinnings,
	decimal CthWinnings,
	decimal OverallWinnings
);


public record CompleteRoundResponse(
	Guid RoundId,
	string FinalStatus,
	decimal TotalPot,
	List<SkinPayoutDetailResponse> SkinPayouts,
	decimal TotalSkinsPaidOut,
	decimal FinalSkinRolloverAmount,
	CthPayoutDetailResponse? CthPayout,
	List<OverallWinnerPayoutResponse> OverallWinnerPayouts,
	decimal TotalOverallWinnerPayout,
	List<PlayerPayoutSummaryResponse> PlayerPayouts,
	string PayoutVerificationMessage
);

// --- Helper DTOs/Records for internal logic ---
file record RoundDetailsForCompletion(
	Guid Id, Guid GroupId, Guid CourseId, Guid FinancialConfigurationId, string Status,
	short NumPlayers, decimal TotalPot, decimal CalculatedSkinValuePerHole, decimal CalculatedCthPayout
);
file record TeamInfoForRound(Guid Id, string TeamNameOrNumber);
file record ParticipantInfoForRound(Guid GolferId, string FullName, Guid TeamId);
file record StoredScoreInfo(Guid TeamId, short HoleNumber, short Score);
file record TeamTotalScore(Guid TeamId, string TeamNameOrNumber, int TotalScore);


// --- Fluent Validator for CompleteRoundRequest ---
public class CompleteRoundRequestValidator : Validator<CompleteRoundRequest>
{
	private readonly NpgsqlDataSource _dataSource;

	public CompleteRoundRequestValidator(NpgsqlDataSource dataSource)
	{
		_dataSource = dataSource;

		RuleFor(x => x.RoundId)
			.NotEmpty().WithMessage("RoundId is required.")
			.MustAsync(async (roundId, cancellationToken) => await RoundExistsAndIsReadyForFinalizationAsync(roundId, cancellationToken))
			.WithMessage(req => $"Round with ID '{req.RoundId}' not found, not in 'Completed' status, or is deleted.");

		RuleFor(x => x.CthWinnerGolferId)
			.NotEmpty().WithMessage("CTH Winner Golfer ID is required.")
			.MustAsync(async (req, cthWinnerId, context, cancellationToken) =>
				await IsGolferParticipantInRoundAsync(req.RoundId, cthWinnerId, cancellationToken))
			.WithMessage("CTH winner is not a valid participant in this round.");
	}

	private async Task<bool> RoundExistsAndIsReadyForFinalizationAsync(Guid roundId, CancellationToken token)
	{
		if (roundId == Guid.Empty) return false;
		await using var connection = await _dataSource.OpenConnectionAsync(token);
		var roundStatus = await connection.QuerySingleOrDefaultAsync<string>(
			"SELECT status::TEXT FROM rounds WHERE id = @RoundId AND is_deleted = FALSE",
			new { RoundId = roundId });

		if (roundStatus == null) return false;
		return roundStatus == "Completed";
	}

	private async Task<bool> IsGolferParticipantInRoundAsync(Guid roundId, Guid golferId, CancellationToken token)
	{
		if (golferId == Guid.Empty) return false;
		await using var connection = await _dataSource.OpenConnectionAsync(token);
		return await connection.ExecuteScalarAsync<bool>(
			"SELECT EXISTS (SELECT 1 FROM round_participants rp JOIN golfers g ON rp.golfer_id = g.id WHERE rp.round_id = @RoundId AND rp.golfer_id = @GolferId AND g.is_deleted = FALSE);",
			new { RoundId = roundId, GolferId = golferId });
	}
}


[FastEndpoints.HttpPost("/rounds/{RoundId:guid}/complete"), Authorize]
public class CompleteRoundEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<CompleteRoundEndpoint> logger)
	: Endpoint<CompleteRoundRequest, CompleteRoundResponse>
{
	public override async Task HandleAsync(CompleteRoundRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User profile not found or inactive.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		await using var finalizationTransaction = await connection.BeginTransactionAsync(ct);
		bool transactionCommitted = false;

		try
		{
			var roundDetails = await connection.QuerySingleOrDefaultAsync<RoundDetailsForCompletion>(@"
                SELECT r.id AS Id, r.group_id AS GroupId, r.course_id AS CourseId, r.financial_configuration_id AS FinancialConfigurationId,
                       r.status::TEXT AS Status, r.num_players AS NumPlayers, r.total_pot AS TotalPot,
                       r.calculated_skin_value_per_hole AS CalculatedSkinValuePerHole, r.calculated_cth_payout AS CalculatedCthPayout
                FROM rounds r
                WHERE r.id = @RoundId AND r.is_deleted = FALSE
                FOR UPDATE;",
				new { req.RoundId },
				finalizationTransaction);

			if (roundDetails == null)
			{
				await finalizationTransaction.RollbackAsync(ct);
				await Send.NotFoundAsync(ct);
				return;
			}

			if (roundDetails.Status != "Completed")
			{
				logger.LogWarning("Attempt to finalize round {RoundId} which is not in 'Completed' status. Current status: {Status}", req.RoundId, roundDetails.Status);
				await finalizationTransaction.RollbackAsync(ct);
				await Send.ResultAsync(TypedResults.Problem(title: "Conflict", detail: $"Round must be in 'Completed' status to be finalized. Current status: {roundDetails.Status}.", statusCode: StatusCodes.Status409Conflict));
				return;
			}

			if (!currentUserInfo.CanScoreGroup(roundDetails.GroupId))
			{
				await finalizationTransaction.RollbackAsync(ct);
				await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to complete this round.", statusCode: StatusCodes.Status403Forbidden));
				return;
			}

			var teamsInRoundData = (await connection.QueryAsync<TeamInfoForRound>(
				"SELECT id AS Id, team_name_or_number AS TeamNameOrNumber FROM round_teams WHERE round_id = @RoundId AND is_deleted = FALSE;",
				new { req.RoundId },
				finalizationTransaction)).ToList();
			var teamsInRound = teamsInRoundData.ToDictionary(t => t.Id);

			var participants = (await connection.QueryAsync<ParticipantInfoForRound>(
				"SELECT rp.golfer_id AS GolferId, g.full_name AS FullName, rp.round_team_id AS TeamId FROM round_participants rp JOIN golfers g ON rp.golfer_id = g.id WHERE rp.round_id = @RoundId AND g.is_deleted = FALSE;",
				new { req.RoundId },
				finalizationTransaction)).ToList();
			var participantsById = participants.ToDictionary(p => p.GolferId);

			var allScoresFromDb = (await connection.QueryAsync<StoredScoreInfo>(
				"SELECT round_team_id AS TeamId, hole_number AS HoleNumber, score AS Score FROM round_scores WHERE round_id = @RoundId;",
				new { req.RoundId },
				finalizationTransaction)).ToList();

			var teamTotalScores = allScoresFromDb
				.GroupBy(s => s.TeamId)
				.Select(g => new TeamTotalScore(
					TeamId: g.Key,
					TeamNameOrNumber: teamsInRound.TryGetValue(g.Key, out var teamInfo) ? teamInfo.TeamNameOrNumber : "Unknown Team",
					TotalScore: g.Sum(s => s.Score)
				))
				.OrderBy(ts => ts.TotalScore)
				.ToList();

			List<Guid> actualOverallWinnerTeamIds = [];

			if (req.OverallWinnerTeamIdOverride.HasValue)
			{
				var overrideTeamId = req.OverallWinnerTeamIdOverride.Value;
				if (!teamsInRound.ContainsKey(overrideTeamId))
				{
					await finalizationTransaction.RollbackAsync(ct);
					await Send.ResultAsync(TypedResults.Problem(title: "Bad Request", detail: $"Provided OverallWinnerTeamIdOverride '{overrideTeamId}' is not a valid team in this round.", statusCode: StatusCodes.Status400BadRequest));
					return;
				}
				var lowestScore = teamTotalScores.FirstOrDefault()?.TotalScore;
				if (lowestScore == null || !teamTotalScores.Any(t => t.TeamId == overrideTeamId && t.TotalScore == lowestScore))
				{
					await finalizationTransaction.RollbackAsync(ct);
					await Send.ResultAsync(TypedResults.Problem(title: "Bad Request", detail: "Override winner did not have the lowest score.", statusCode: StatusCodes.Status400BadRequest));
					return;
				}
				actualOverallWinnerTeamIds.Add(overrideTeamId);
			}
			else
			{
				var lowestScore = teamTotalScores.FirstOrDefault()?.TotalScore;
				if (lowestScore is null)
				{
					await finalizationTransaction.RollbackAsync(ct);
					await Send.ResultAsync(TypedResults.Problem(title: "Bad Request", detail: "No scores found for this round.", statusCode: StatusCodes.Status400BadRequest));
					return;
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
					await Send.ResultAsync(TypedResults.Problem(problemDetails));
					return;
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
					"UPDATE round_scores SET is_skin_winner = TRUE, skin_value_won = @Amount WHERE round_id = @RoundId AND round_team_id = @TeamId AND hole_number = @HoleNumber;",
					new { Amount = skin.AmountWon, req.RoundId, skin.TeamId, skin.HoleNumber },
					finalizationTransaction);
			}

			foreach (var winner in calc.OverallWinnerPayouts)
			{
				await connection.ExecuteAsync(
					"UPDATE round_teams SET is_overall_winner = TRUE WHERE id = @TeamId AND round_id = @RoundId;",
					new { winner.TeamId, req.RoundId },
					finalizationTransaction);
			}

			const string insertPayoutSummarySql = @"
                INSERT INTO round_payout_summary (round_id, golfer_id, team_id, total_winnings, breakdown, calculated_at)
                VALUES (@RoundId, @GolferId, @TeamId, @TotalWinnings, @Breakdown::jsonb, NOW());";
			foreach (var participant in participants)
			{
				var breakdown = calc.PerPlayerBreakdowns[participant.GolferId];
				var totalWinnings = calc.PerPlayerTotalWinnings[participant.GolferId];
				await connection.ExecuteAsync(insertPayoutSummarySql, new
				{
					req.RoundId,
					participant.GolferId,
					participant.TeamId,
					TotalWinnings = totalWinnings,
					Breakdown = JsonSerializer.Serialize(breakdown)
				}, finalizationTransaction);
			}

			const string updateRoundToFinalizedSql = @"
                UPDATE rounds SET status = 'Finalized'::round_status_enum, cth_winner_golfer_id = @CthWinnerGolferId, final_skin_rollover_amount = @FinalSkinRolloverAmount, final_total_skins_payout = @FinalTotalSkinsPayout, final_overall_winner_payout_amount = @FinalOverallWinnerPayoutAmount, finalized_at = NOW()
                WHERE id = @RoundId AND status = 'Completed'::round_status_enum;";
			var rowsAffected = await connection.ExecuteAsync(updateRoundToFinalizedSql, new
			{
				req.CthWinnerGolferId,
				calc.FinalSkinRolloverAmount,
				FinalTotalSkinsPayout = calc.TotalSkinsPaidOut,
				FinalOverallWinnerPayoutAmount = calc.TotalOverallWinnerPayoutPaid,
				req.RoundId
			}, finalizationTransaction);

			if (rowsAffected == 0)
			{
				await finalizationTransaction.RollbackAsync(ct);
				await Send.ResultAsync(TypedResults.Problem(title: "Conflict", detail: "Round could not be finalized because its status changed concurrently.", statusCode: StatusCodes.Status409Conflict));
				return;
			}

			await finalizationTransaction.CommitAsync(ct);
			transactionCommitted = true;

			const string selectPayoutsSql = "SELECT golfer_id as GolferId, total_winnings as TotalWinnings, breakdown FROM round_payout_summary WHERE round_id = @RoundId;";
			var payoutSummariesFromDb = await connection.QueryAsync<(Guid GolferId, decimal TotalWinnings, string Breakdown)>(selectPayoutsSql, new { req.RoundId });

			var playerPayouts = payoutSummariesFromDb.Select(p => {
				var breakdown = JsonSerializer.Deserialize<PlayerPayoutBreakdown>(p.Breakdown) ?? new PlayerPayoutBreakdown(0, 0, 0);
				var participant = participantsById[p.GolferId];
				var team = teamsInRound[participant.TeamId];
				return new PlayerPayoutSummaryResponse(p.GolferId, participant.FullName, team.Id, team.TeamNameOrNumber, p.TotalWinnings, breakdown);
			}).ToList();

			decimal totalDistributed = calc.TotalSkinsPaidOut + calc.ActualCthPaidOut + calc.TotalOverallWinnerPayoutPaid + calc.FinalSkinRolloverAmount + calc.RoundingRemainder;
			string remainderSegment = calc.RoundingRemainder > 0m ? $" + Rounding Remainder ({calc.RoundingRemainder:C2})" : string.Empty;
			string verificationMessage = $"Verification: Total Pot ({roundDetails.TotalPot:C2}). Distributed: Skins ({calc.TotalSkinsPaidOut:C2}) + CTH ({calc.ActualCthPaidOut:C2}) + Overall Winners ({calc.TotalOverallWinnerPayoutPaid:C2}) + Rollover ({calc.FinalSkinRolloverAmount:C2}){remainderSegment} = {totalDistributed:C2}.";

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
			await Send.OkAsync(finalResponse, ct);
		}
		catch (Exception ex)
		{
			if (!transactionCommitted)
			{
				await finalizationTransaction.RollbackAsync(ct);
			}
			logger.LogError(ex, "Error during finalization phase of completing round {RoundId}", req.RoundId);
			var errorProblem = TypedResults.Problem(title: "Internal Server Error", detail: "An unexpected error occurred while finalizing the round and calculating payouts.", statusCode: StatusCodes.Status500InternalServerError);
			await Send.ResultAsync(errorProblem);
		}
	}
}
