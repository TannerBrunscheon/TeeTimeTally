using System.Text.Json;
using Dapper;
using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Rounds;

public class GetRoundByIdRequest
{
	[FromRoute]
	public Guid RoundId { get; set; }
}

public record GolferParticipantResponse(Guid GolferId, string FullName);

public record TeamInRoundResponse(
	Guid TeamId,
	string TeamNameOrNumber,
	List<GolferParticipantResponse> Members,
	bool IsOverallWinner
);

public record ScoreDetailResponse(
	Guid TeamId,
	short HoleNumber,
	short Score,
	bool IsSkinWinner,
	decimal SkinValueWon
);

public record RoundFinancialsResponse(
	Guid FinancialConfigurationIdUsed,
	decimal OriginalBuyInAmount,
	string OriginalSkinValueFormula,
	string OriginalCthPayoutFormula,
	decimal PerRoundCalculatedSkinValuePerHole,
	decimal PerRoundCalculatedCthPayout
);

public record GetRoundByIdResponse(
	Guid RoundId,
	DateTime RoundDate,
	string Status,
	Guid GroupId,
	string GroupName,
	Guid CourseId,
	string CourseName,
	short CourseCthHoleNumber,
	short NumPlayers,
	decimal TotalPot,
	RoundFinancialsResponse Financials,
	List<TeamInRoundResponse> Teams,
	List<ScoreDetailResponse> Scores,
	Guid? CthWinnerGolferId,
	string? CthWinnerGolferName,
	decimal? FinalSkinRolloverAmount,
	decimal? FinalTotalSkinsPayout,
	decimal? FinalOverallWinnerPayoutAmount,
	DateTime? FinalizedAt,
	DateTime CreatedAt,
	DateTime UpdatedAt,
	List<PlayerPayoutSummaryResponse>? PlayerPayouts,
	string? PayoutVerificationMessage
);

file record RoundBaseInfo(
	Guid RoundId, DateTime RoundDate, string Status, Guid GroupId, string GroupName,
	Guid CourseId, string CourseName, short CourseCthHoleNumber, short NumPlayers, decimal TotalPot,
	Guid FinancialConfigurationIdUsed, decimal OriginalBuyInAmount, string OriginalSkinValueFormula, string OriginalCthPayoutFormula,
	decimal PerRoundCalculatedSkinValuePerHole, decimal PerRoundCalculatedCthPayout,
	Guid? CthWinnerGolferId, decimal? FinalSkinRolloverAmount, decimal? FinalTotalSkinsPayout,
	decimal? FinalOverallWinnerPayoutAmount, DateTime? FinalizedAt, DateTime CreatedAt, DateTime UpdatedAt
);

file record RoundTeamRow(Guid TeamId, string TeamNameOrNumber, bool IsOverallWinner);
file record RoundParticipantRow(Guid TeamId, Guid GolferId, string FullName);
file record RoundPayoutSummaryRow(Guid GolferId, string FullName, Guid TeamId, string TeamName, decimal TotalWinnings, string Breakdown);

[FastEndpoints.HttpGet("/rounds/{RoundId:guid}"), Authorize]
public class GetRoundByIdEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<GetRoundByIdEndpoint> logger) : Endpoint<GetRoundByIdRequest, GetRoundByIdResponse>
{
	public override async Task HandleAsync(GetRoundByIdRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User profile not found.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		const int dbCommandTimeoutSeconds = 60;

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
			roundSql, new { req.RoundId }, commandTimeout: dbCommandTimeoutSeconds);

		if (roundBaseInfo == null)
		{
			await Send.NotFoundAsync(ct);
			return;
		}

		bool isAuthorized = currentUserInfo.CanViewGroup(roundBaseInfo.GroupId);
		if (!isAuthorized)
		{
			isAuthorized = await connection.QuerySingleOrDefaultAsync<bool>(
				"SELECT TRUE FROM round_participants WHERE round_id = @RoundId AND golfer_id = @GolferId;",
				new { req.RoundId, GolferId = currentUserInfo.Id }, commandTimeout: dbCommandTimeoutSeconds);
		}

		if (!isAuthorized)
		{
			logger.LogWarning("User {Auth0UserId} (GolferId {GolferId}) is not authorized to view round {RoundId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.RoundId);
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to view this round.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		const string teamsSql = @"
            SELECT id AS TeamId, team_name_or_number AS TeamNameOrNumber, is_overall_winner AS IsOverallWinner
            FROM round_teams
            WHERE round_id = @RoundId AND is_deleted = FALSE;";
		var dbTeams = (await connection.QueryAsync<RoundTeamRow>(teamsSql, new { req.RoundId }, commandTimeout: dbCommandTimeoutSeconds)).ToList();

		const string participantsSql = @"
            SELECT rp.round_team_id AS TeamId, rp.golfer_id AS GolferId, g.full_name AS FullName
            FROM round_participants rp
            JOIN golfers g ON rp.golfer_id = g.id
            WHERE rp.round_id = @RoundId AND g.is_deleted = FALSE;";
		var dbParticipants = (await connection.QueryAsync<RoundParticipantRow>(participantsSql, new { req.RoundId }, commandTimeout: dbCommandTimeoutSeconds)).ToList();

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
		var scores = (await connection.QueryAsync<ScoreDetailResponse>(scoresSql, new { req.RoundId }, commandTimeout: dbCommandTimeoutSeconds)).ToList();

		string? cthWinnerName = null;
		if (roundBaseInfo.CthWinnerGolferId.HasValue && roundBaseInfo.CthWinnerGolferId.Value != Guid.Empty)
		{
			cthWinnerName = await connection.QuerySingleOrDefaultAsync<string>(
				"SELECT full_name FROM golfers WHERE id = @GolferId AND is_deleted = FALSE;",
				new { GolferId = roundBaseInfo.CthWinnerGolferId.Value }, commandTimeout: dbCommandTimeoutSeconds);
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
                       rps.breakdown::text AS Breakdown
                FROM round_payout_summary rps
                JOIN golfers g ON rps.golfer_id = g.id
                JOIN round_teams rt ON rps.team_id = rt.id
                WHERE rps.round_id = @RoundId;";
			var payoutSummariesFromDb = await connection.QueryAsync<RoundPayoutSummaryRow>(
				selectPayoutsSql, new { req.RoundId }, commandTimeout: dbCommandTimeoutSeconds);

			playerPayouts = payoutSummariesFromDb.Select(p =>
			{
				var breakdown = JsonSerializer.Deserialize<PlayerPayoutBreakdown>(p.Breakdown) ?? new PlayerPayoutBreakdown(0, 0, 0);
				return new PlayerPayoutSummaryResponse(p.GolferId, p.FullName, p.TeamId, p.TeamName, p.TotalWinnings, breakdown);
			}).ToList();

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
			string remainderSegment = roundingRemainder > 0m ? $" + Rounding Remainder ({roundingRemainder:C2})" : string.Empty;

			payoutVerificationMessage = $"Verification: Total Pot ({roundBaseInfo.TotalPot:C2}). Distributed: Skins ({totalSkins:C2}) + CTH ({cthPayout:C2}) + Overall Winners ({overallPayout:C2}) + Rollover ({rollover:C2}){remainderSegment} = {totalAccounted:C2}.";
			payoutVerificationMessage += Math.Abs(totalAccounted - roundBaseInfo.TotalPot) > 0.01m
				? " DISCREPANCY DETECTED!"
				: " BALANCED.";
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
				PerRoundCalculatedCthPayout: roundBaseInfo.PerRoundCalculatedCthPayout
			),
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
			PayoutVerificationMessage: payoutVerificationMessage
		);

		await Send.OkAsync(response, ct);
	}
}
