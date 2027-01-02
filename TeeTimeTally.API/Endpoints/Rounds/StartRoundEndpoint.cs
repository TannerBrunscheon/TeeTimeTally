using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Rounds;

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
	public List<Guid> AllParticipatingGolferIds { get; set; } = new();
	public List<TeamDefinitionRequest> Teams { get; set; } = new();
	public DateTime? RoundDate { get; set; }
}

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
	Guid FinancialConfigurationIdUsed,
	DateTime RoundDate,
	string Status,
	int NumPlayers,
	decimal TotalPot,
	decimal CalculatedSkinValuePerHole,
	decimal CalculatedCthPayout,
	List<RoundTeamResponse> TeamsInRound,
	DateTime CreatedAt
);

[FastEndpoints.HttpPost("/groups/{GroupId:guid}/rounds"), Authorize]
public class StartRoundEndpoint(RoundOperations roundOperations)
	: Endpoint<StartRoundRequest, StartRoundResponse>
{
	public override async Task HandleAsync(StartRoundRequest req, CancellationToken ct)
	{
		var result = await roundOperations.StartRoundAsync(req, HttpContext.GetCurrentGolfer(), ct);
		if (!result.IsSuccess)
		{
			await Send.ResultAsync(result.Error!);
			return;
		}
		await Send.ResponseAsync(result.Value!, result.StatusCode, ct);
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
