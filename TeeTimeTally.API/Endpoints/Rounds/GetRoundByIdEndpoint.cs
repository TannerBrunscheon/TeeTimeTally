using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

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

[FastEndpoints.HttpGet("/rounds/{RoundId:guid}"), Authorize]
public class GetRoundByIdEndpoint(RoundOperations roundOperations)
	: Endpoint<GetRoundByIdRequest, GetRoundByIdResponse>
{
	public override async Task HandleAsync(GetRoundByIdRequest req, CancellationToken ct)
	{
		var result = await roundOperations.GetRoundAsync(req.RoundId, HttpContext.GetCurrentGolfer(), ct);
		if (!result.IsSuccess)
		{
			await Send.ResultAsync(result.Error!);
			return;
		}
		await Send.OkAsync(result.Value!, ct);
	}
}
