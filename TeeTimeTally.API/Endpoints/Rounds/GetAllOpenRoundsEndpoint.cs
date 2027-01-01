using Dapper;
using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Rounds;

// --- DTOs for this endpoint ---
public record GetAllOpenRoundsResponse(
	Guid RoundId,
	DateTime RoundDate,
	string Status,
	Guid GroupId,
	string GroupName,
	Guid CourseId,
	string CourseName,
	short? NumPlayers // Changed from int to short? (nullable short)
);

[HttpGet("/rounds/open"), Authorize]
public class GetAllOpenRoundsEndpoint(
	NpgsqlDataSource dataSource,
	ILogger<GetAllOpenRoundsEndpoint> logger)
	: EndpointWithoutRequest<IEnumerable<GetAllOpenRoundsResponse>>
{
	public override async Task HandleAsync(CancellationToken ct)
	{
		var currentUserInfo = HttpContext.GetCurrentGolfer();
		await using var connection = await dataSource.OpenConnectionAsync(ct);

		string sql;
		object? queryParams;
		// Statuses considered "open" for viewing in this list.
		// "Completed" means scores are in, but it's not yet "Finalized" with payouts.
		var openStatuses = new[] { "SetupComplete", "InProgress", "Completed" };

		if (currentUserInfo.IsSystemAdmin)
		{
			logger.LogInformation("Admin user {GolferId} fetching all open rounds.", currentUserInfo.Id);
			sql = @"
                SELECT
                    r.id AS RoundId,
                    r.round_date::timestamp AS RoundDate,
                    r.status::TEXT AS Status,
                    r.group_id AS GroupId,
                    g.name AS GroupName,
                    r.course_id AS CourseId,
                    c.name AS CourseName,
                    r.num_players AS NumPlayers
                FROM rounds r
                INNER JOIN groups g ON r.group_id = g.id
                INNER JOIN courses c ON r.course_id = c.id
                WHERE r.is_deleted = FALSE 
                  AND g.is_deleted = FALSE 
                  AND c.is_deleted = FALSE
                  AND r.status::TEXT = ANY(@OpenStatuses)
                ORDER BY r.round_date DESC, g.name;";
			queryParams = new { OpenStatuses = openStatuses };
		}
		else // Non-admin user - fetch open rounds for groups they belong to
		{
			logger.LogInformation("User {GolferId} fetching open rounds for their groups.", currentUserInfo.Id);
			sql = @"
                SELECT
                    r.id AS RoundId,
                    r.round_date::timestamp AS RoundDate,
                    r.status::TEXT AS Status,
                    r.group_id AS GroupId,
                    g.name AS GroupName,
                    r.course_id AS CourseId,
                    c.name AS CourseName,
                    r.num_players AS NumPlayers
                FROM rounds r
                INNER JOIN groups g ON r.group_id = g.id
                INNER JOIN courses c ON r.course_id = c.id
                INNER JOIN group_members gm ON g.id = gm.group_id
                WHERE r.is_deleted = FALSE 
                  AND g.is_deleted = FALSE 
                  AND c.is_deleted = FALSE
                  AND r.status::TEXT = ANY(@OpenStatuses)
                  AND gm.golfer_id = @CurrentGolferId
                ORDER BY r.round_date DESC, g.name;";
			queryParams = new { CurrentGolferId = currentUserInfo.Id, OpenStatuses = openStatuses };
		}

		var openRounds = await connection.QueryAsync<GetAllOpenRoundsResponse>(
			new CommandDefinition(sql, queryParams, cancellationToken: ct));

		await Send.OkAsync(openRounds ?? Enumerable.Empty<GetAllOpenRoundsResponse>(), ct);
	}
}
