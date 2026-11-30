using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Groups;

public class GetGroupByIdRequest
{
	public Guid Id { get; set; }
}

[HttpGet("/groups/{Id}"), Authorize]
public class GetGroupByIdEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<GetGroupByIdEndpoint> logger) : Endpoint<GetGroupByIdRequest, GroupResponse>
{
	public override async Task HandleAsync(GetGroupByIdRequest req, CancellationToken ct)
	{
		var currentGolfer = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentGolfer is null || !currentGolfer.CanViewGroup(req.Id))
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Forbidden",
				detail: "You do not have access to this group.",
				statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			var group = await GroupQueries.FetchByIdAsync(connection, req.Id, ct);
			if (group is null)
			{
				await Send.NotFoundAsync(ct);
				return;
			}

			await Send.OkAsync(group, ct);
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Error fetching group with ID {GroupId}.", req.Id);
			await Send.ResultAsync(TypedResults.Problem(
				title: "Database Error",
				detail: "An error occurred while fetching group data.",
				statusCode: StatusCodes.Status500InternalServerError));
		}
	}
}
