using Dapper;
using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Admin;

public sealed class SetGolferAdminStatusRequest
{
	[FromRoute]
	public Guid Id { get; set; }

	public bool IsSystemAdmin { get; set; }
}

public sealed record SetGolferAdminStatusResponse(
	Guid Id,
	string FullName,
	string? Email,
	bool IsSystemAdmin,
	DateTime UpdatedAt
);

[FastEndpoints.HttpPut("/admin/golfers/{Id:guid}/admin-status"), Authorize(Policy = AuthPolicies.AdminOnly)]
public class SetGolferAdminStatusEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<SetGolferAdminStatusEndpoint> logger)
	: Endpoint<SetGolferAdminStatusRequest, SetGolferAdminStatusResponse>
{
	public override async Task HandleAsync(SetGolferAdminStatusRequest req, CancellationToken ct)
	{
		var currentGolfer = await currentGolferService.GetCurrentGolferAsync(ct);
		if (currentGolfer is not null && currentGolfer.Id == req.Id && !req.IsSystemAdmin)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Conflict",
				detail: "You cannot remove your own System Admin role.",
				statusCode: StatusCodes.Status409Conflict));
			return;
		}

		const string sql = @"
            UPDATE golfers
            SET is_system_admin = @IsSystemAdmin,
                updated_at = NOW()
            WHERE id = @Id AND is_deleted = FALSE
            RETURNING id AS Id, full_name AS FullName, email AS Email, is_system_admin AS IsSystemAdmin, updated_at AS UpdatedAt;";

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			var updated = await connection.QuerySingleOrDefaultAsync<SetGolferAdminStatusResponse>(sql, new { req.Id, req.IsSystemAdmin });

			if (updated is null)
			{
				await Send.NotFoundAsync(ct);
				return;
			}

			logger.LogInformation("Admin {AdminId} set IsSystemAdmin={IsAdmin} for golfer {TargetGolferId}.",
				currentGolfer?.Id, req.IsSystemAdmin, req.Id);

			await Send.OkAsync(updated, ct);
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Error updating admin status for golfer {GolferId}.", req.Id);
			await Send.ResultAsync(TypedResults.Problem(
				title: "Database Error",
				detail: "An error occurred while updating admin status.",
				statusCode: StatusCodes.Status500InternalServerError));
		}
	}
}
