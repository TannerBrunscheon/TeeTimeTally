using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Rounds;

public class CompleteRoundRequest
{
	[FromRoute]
	public Guid RoundId { get; set; }
	public Guid CthWinnerGolferId { get; set; }
	public Guid? OverallWinnerTeamIdOverride { get; set; }
}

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

public class CompleteRoundRequestValidator : Validator<CompleteRoundRequest>
{
	public CompleteRoundRequestValidator()
	{
		RuleFor(x => x.RoundId)
			.NotEmpty().WithMessage("RoundId is required.");

		RuleFor(x => x.CthWinnerGolferId)
			.NotEmpty().WithMessage("CTH Winner Golfer ID is required.");
	}
}

[FastEndpoints.HttpPost("/rounds/{RoundId:guid}/complete"), Authorize]
public class CompleteRoundEndpoint(RoundOperations roundOperations)
	: Endpoint<CompleteRoundRequest, CompleteRoundResponse>
{
	public override async Task HandleAsync(CompleteRoundRequest req, CancellationToken ct)
	{
		var result = await roundOperations.CompleteRoundAsync(req, HttpContext.GetCurrentGolfer(), ct);
		if (!result.IsSuccess)
		{
			await Send.ResultAsync(result.Error!);
			return;
		}
		await Send.OkAsync(result.Value!, ct);
	}
}
