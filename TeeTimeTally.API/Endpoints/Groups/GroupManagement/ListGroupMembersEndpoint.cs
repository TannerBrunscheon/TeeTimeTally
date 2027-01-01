using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using Dapper;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Groups.GroupManagement;

// --- DTOs for this endpoint ---
public class ListGroupMembersRequest
{
	/// <summary>
	/// The ID of the Group for which to list members.
	/// </summary>
	[FromRoute]
	public Guid GroupId { get; set; }
}

public record ListGroupMembersResponse(
	Guid GolferId,
	string FullName,
	string Email,
	bool IsScorer,
	DateTime JoinedAt
);


[FastEndpoints.HttpGet("/groups/{GroupId:guid}/members"), Authorize]
public class ListGroupMembersEndpoint(
	NpgsqlDataSource dataSource,
	ILogger<ListGroupMembersEndpoint> logger) : Endpoint<ListGroupMembersRequest, IEnumerable<ListGroupMembersResponse>>
{
	private readonly NpgsqlDataSource _dataSource = dataSource;
	private readonly ILogger<ListGroupMembersEndpoint> _logger = logger;

	public override async Task HandleAsync(ListGroupMembersRequest req, CancellationToken ct)
	{
		var currentUserInfo = HttpContext.GetCurrentGolfer();
		if (!currentUserInfo.CanViewGroup(req.GroupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to view members of this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await _dataSource.OpenConnectionAsync(ct);
		_logger.LogInformation("User {Auth0UserId} (GolferId: {GolferId}) authorized to list members for group {GroupId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.GroupId);

		// Check if the group itself exists and is active
		var groupExists = await connection.QuerySingleOrDefaultAsync<bool>(
			new CommandDefinition(
				"SELECT TRUE FROM groups WHERE id = @GroupId AND is_deleted = FALSE;",
				new { req.GroupId },
				cancellationToken: ct));

		if (!groupExists)
		{
			_logger.LogWarning("Attempt to list members for non-existent or inactive group {GroupId}.", req.GroupId);
			var notFoundProblem = TypedResults.Problem(title: "Not Found", detail: "Target group not found or is inactive.", statusCode: StatusCodes.Status404NotFound);
			await Send.ResultAsync(notFoundProblem);
			return;
		}

		// Fetch group members
		const string sql = @"
            SELECT
                gm.golfer_id AS GolferId,
                g.full_name AS FullName,
                g.email AS Email,
                gm.is_scorer AS IsScorer,
                gm.joined_at AS JoinedAt
            FROM group_members gm
            INNER JOIN golfers g ON gm.golfer_id = g.id
            WHERE gm.group_id = @GroupId
              AND g.is_deleted = FALSE -- Only include active golfers in the member list
            ORDER BY g.full_name;";

		var members = await connection.QueryAsync<ListGroupMembersResponse>(
			new CommandDefinition(sql, new { req.GroupId }, cancellationToken: ct));

		await Send.OkAsync(members ?? Enumerable.Empty<ListGroupMembersResponse>(), ct);
	}
}