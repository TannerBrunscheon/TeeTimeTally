using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using Dapper;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Features.Groups.Endpoints.ListGroupMembers;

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
	ICurrentGolferService currentGolferService,
	ILogger<ListGroupMembersEndpoint> logger) : Endpoint<ListGroupMembersRequest, IEnumerable<ListGroupMembersResponse>>
{
	private readonly NpgsqlDataSource _dataSource = dataSource;
	private readonly ILogger<ListGroupMembersEndpoint> _logger = logger;

	public override async Task HandleAsync(ListGroupMembersRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null || !currentUserInfo.CanViewGroup(req.GroupId))
		{
			await SendResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to view members of this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await _dataSource.OpenConnectionAsync(ct);
		_logger.LogInformation("User {Auth0UserId} (GolferId: {GolferId}) authorized to list members for group {GroupId}.", currentUserInfo.Auth0UserId, currentUserInfo.Id, req.GroupId);

		// Check if the group itself exists and is active
		var groupExists = await connection.QuerySingleOrDefaultAsync<bool>(
			"SELECT TRUE FROM groups WHERE id = @GroupId AND is_deleted = FALSE;",
			new { req.GroupId });

		if (!groupExists)
		{
			_logger.LogWarning("Attempt to list members for non-existent or inactive group {GroupId}.", req.GroupId);
			var notFoundProblem = TypedResults.Problem(title: "Not Found", detail: "Target group not found or is inactive.", statusCode: StatusCodes.Status404NotFound);
			await SendResultAsync(notFoundProblem);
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

		IEnumerable<ListGroupMembersResponse> members;

		try
		{
			members = await connection.QueryAsync<ListGroupMembersResponse>(sql, new { req.GroupId });
		}
		catch (Exception ex)
		{
			_logger.LogError(ex, "Error fetching members for group {GroupId}.", req.GroupId);
			var errorProblem = TypedResults.Problem(
				title: "Database Error",
				detail: "An error occurred while fetching group members.",
				statusCode: StatusCodes.Status500InternalServerError);
			await SendResultAsync(errorProblem);
			return;
		}

		await SendOkAsync(members ?? Enumerable.Empty<ListGroupMembersResponse>(), ct);
	}
}