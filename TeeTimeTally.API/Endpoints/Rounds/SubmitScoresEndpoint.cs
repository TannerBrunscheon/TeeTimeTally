using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Rounds;

public record TeamHoleScoreRequest(
	Guid TeamId,
	int HoleNumber,
	int Score
);

public class SubmitScoresRequest
{
	[FromRoute]
	public Guid RoundId { get; set; }

	public List<TeamHoleScoreRequest> ScoresToSubmit { get; set; } = new();
}

public record SubmitScoresResponse(
	string Message,
	Guid RoundId,
	int ScoresProcessedSuccessfully,
	string? RoundStatusAfterSubmit
);

public class SubmitScoresRequestValidator : Validator<SubmitScoresRequest>
{
	public SubmitScoresRequestValidator()
	{
		RuleFor(x => x.RoundId)
			.NotEmpty().WithMessage("RoundId is required.");

		RuleFor(x => x.ScoresToSubmit)
			.NotEmpty().WithMessage("At least one score entry must be provided.")
			.Must(scores =>
			{
				if (scores == null) return true;
				var distinctEntries = scores.Select(s => new { s.TeamId, s.HoleNumber }).Distinct().Count();
				return distinctEntries == scores.Count;
			}).WithMessage("Duplicate team/hole score entries found in the request.");

		RuleForEach(x => x.ScoresToSubmit).ChildRules(scoreEntry =>
		{
			scoreEntry.RuleFor(s => s.TeamId).NotEmpty();
			scoreEntry.RuleFor(s => s.HoleNumber).InclusiveBetween(1, 18);
			scoreEntry.RuleFor(s => s.Score).GreaterThan(0).WithMessage("Score must be a positive value.");
		});
	}
}

[FastEndpoints.HttpPost("/rounds/{RoundId:guid}/scores"), Authorize]
public class SubmitScoresEndpoint(RoundOperations roundOperations)
	: Endpoint<SubmitScoresRequest, SubmitScoresResponse>
{
	public override async Task HandleAsync(SubmitScoresRequest req, CancellationToken ct)
	{
		var result = await roundOperations.SubmitScoresAsync(req, HttpContext.GetCurrentGolfer(), ct);
		if (!result.IsSuccess)
		{
			await Send.ResultAsync(result.Error!);
			return;
		}
		await Send.OkAsync(result.Value!, ct);
	}
}
