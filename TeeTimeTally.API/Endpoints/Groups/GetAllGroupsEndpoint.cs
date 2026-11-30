using Dapper;
using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Groups;

[HttpGet("/groups"), Authorize]
public class GetAllGroupsEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<GetAllGroupsEndpoint> logger) : EndpointWithoutRequest<IEnumerable<GroupResponse>>
{
	private static readonly string AdminSql = $@"
        SELECT {GroupQueries.SelectColumns}
        FROM groups g
        LEFT JOIN group_financial_configurations gfc
            ON g.active_financial_configuration_id = gfc.id AND gfc.is_deleted = FALSE
        WHERE g.is_deleted = FALSE
        ORDER BY g.name;";

	private static readonly string MemberSql = $@"
        SELECT {GroupQueries.SelectColumns}
        FROM groups g
        INNER JOIN group_members gm ON g.id = gm.group_id
        LEFT JOIN group_financial_configurations gfc
            ON g.active_financial_configuration_id = gfc.id AND gfc.is_deleted = FALSE
        WHERE g.is_deleted = FALSE AND gm.golfer_id = @CurrentGolferId
        ORDER BY g.name;";

	public override async Task HandleAsync(CancellationToken ct)
	{
		var currentGolfer = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentGolfer is null)
		{
			await Send.OkAsync([], ct);
			return;
		}

		var sql = currentGolfer.IsSystemAdmin ? AdminSql : MemberSql;
		var parameters = currentGolfer.IsSystemAdmin ? null : new { CurrentGolferId = currentGolfer.Id };

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			var rows = await connection.QueryAsync<GroupFlatRow>(
				new CommandDefinition(sql, parameters, cancellationToken: ct));
			await Send.OkAsync(rows.Select(r => r.ToResponse()).ToList(), ct);
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Error fetching groups. Admin query: {IsAdmin}", currentGolfer.IsSystemAdmin);
			await Send.ResultAsync(TypedResults.Problem(
				title: "Database Error",
				detail: "An error occurred while fetching groups data.",
				statusCode: StatusCodes.Status500InternalServerError));
		}
	}
}
