using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Features.Rounds.Endpoints;

public class GetGroupRoundHistoryRequest
{
	[FromRoute]
	public Guid GroupId { get; set; }
}

public class RoundHistoryItem
{
	public Guid RoundId { get; set; }
	public DateTime RoundDate { get; set; }
	public string CourseName { get; set; } = string.Empty;
	public short NumPlayers { get; set; }
	public decimal TotalPot { get; set; }
	public string Status { get; set; } = string.Empty;
}

public class GetGroupRoundHistoryResponse
{
	public List<RoundHistoryItem> Rounds { get; set; } = new();
}

public class GetGroupRoundHistoryRequestValidator : Validator<GetGroupRoundHistoryRequest>
{
	public GetGroupRoundHistoryRequestValidator()
	{
		RuleFor(x => x.GroupId).NotEmpty();
	}
}


[FastEndpoints.HttpGet("/groups/{GroupId:guid}/rounds/history"), Authorize]
public class GetGroupRoundHistoryEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<GetGroupRoundHistoryEndpoint> logger) : Endpoint<GetGroupRoundHistoryRequest, GetGroupRoundHistoryResponse>
{
	public override async Task HandleAsync(GetGroupRoundHistoryRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null || !currentUserInfo.CanViewGroup(req.GroupId))
		{
			await SendResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to view rounds for this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		logger.LogInformation("User {UserId} (GolferId: {GolferId}) authorized for viewing rounds in group {GroupId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.GroupId);

		const string sql = @"
            SELECT
                r.id AS RoundId,
                r.round_date::timestamp AS RoundDate,
                c.name AS CourseName,
                r.num_players AS NumPlayers,
                r.total_pot AS TotalPot,
                r.status::TEXT AS Status
            FROM
                rounds r
            JOIN
                courses c ON r.course_id = c.id
            WHERE
                r.group_id = @GroupId
                AND r.is_deleted = FALSE
            ORDER BY
                r.round_date DESC;";

		var rounds = await connection.QueryAsync<RoundHistoryItem>(sql, new { req.GroupId });

		var response = new GetGroupRoundHistoryResponse
		{
			Rounds = rounds.ToList()
		};

		await SendOkAsync(response, ct);
	}
}
