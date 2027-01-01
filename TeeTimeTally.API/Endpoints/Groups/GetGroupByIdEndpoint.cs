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
	NpgsqlDataSource dataSource) : Endpoint<GetGroupByIdRequest, GroupResponse>
{
	public override async Task HandleAsync(GetGroupByIdRequest req, CancellationToken ct)
	{
		var currentGolfer = HttpContext.GetCurrentGolfer();
		if (!currentGolfer.CanViewGroup(req.Id))
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Forbidden",
				detail: "You do not have access to this group.",
				statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		var group = await GroupQueries.FetchByIdAsync(connection, req.Id, ct);
		if (group is null)
		{
			await Send.NotFoundAsync(ct);
			return;
		}

		await Send.OkAsync(group, ct);
	}
}
