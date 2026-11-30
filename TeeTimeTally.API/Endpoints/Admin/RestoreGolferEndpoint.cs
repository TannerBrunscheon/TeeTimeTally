using Dapper;
using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Admin;

public sealed class RestoreGolferRequest
{
	[FromRoute]
	public Guid Id { get; set; }
}

public sealed record RestoreGolferResponse(
	Guid Id,
	string FullName,
	string? Email,
	bool IsSystemAdmin,
	bool IsDeleted,
	DateTime UpdatedAt
);

[FastEndpoints.HttpPut("/admin/golfers/{Id:guid}/restore"), Authorize(Policy = AuthPolicies.AdminOnly)]
public class RestoreGolferEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<RestoreGolferEndpoint> logger)
	: Endpoint<RestoreGolferRequest, RestoreGolferResponse>
{
	public override async Task HandleAsync(RestoreGolferRequest req, CancellationToken ct)
	{
		const string sql = @"
            UPDATE golfers
            SET is_deleted = FALSE,
                deleted_at = NULL,
                updated_at = NOW()
            WHERE id = @Id AND is_deleted = TRUE
            RETURNING id AS Id, full_name AS FullName, email AS Email, is_system_admin AS IsSystemAdmin, is_deleted AS IsDeleted, updated_at AS UpdatedAt;";

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			var restored = await connection.QuerySingleOrDefaultAsync<RestoreGolferResponse>(sql, new { req.Id });

			if (restored is null)
			{
				await Send.NotFoundAsync(ct);
				return;
			}

			var admin = await currentGolferService.GetCurrentGolferAsync(ct);
			logger.LogInformation("Admin {AdminId} restored golfer {GolferId}.", admin?.Id, req.Id);
			await Send.OkAsync(restored, ct);
		}
		catch (PostgresException ex) when (ex.SqlState == "23505")
		{
			logger.LogWarning(ex, "Unique constraint conflict while restoring golfer {GolferId}.", req.Id);
			await Send.ResultAsync(TypedResults.Problem(
				title: "Conflict",
				detail: "Cannot restore this golfer because another active account already uses the same email or Auth0 ID.",
				statusCode: StatusCodes.Status409Conflict));
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Error restoring golfer {GolferId}.", req.Id);
			await Send.ResultAsync(TypedResults.Problem(
				title: "Database Error",
				detail: "An error occurred while restoring the golfer.",
				statusCode: StatusCodes.Status500InternalServerError));
		}
	}
}
