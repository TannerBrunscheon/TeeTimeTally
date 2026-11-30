using FastEndpoints;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using Dapper;
using Microsoft.AspNetCore.Mvc;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Golfer;

// --- DTO for this endpoint ---
public class DeleteGolferRequest
{
	/// <summary>
	/// The ID (UUID) of the golfer to be soft-deleted.
	/// </summary>
	[FromRoute] // Ensure this is bound from the route
	public Guid Id { get; set; }
}

// No specific Response DTO for a successful 204 No Content.

[FastEndpoints.HttpDelete("/golfers/{Id:guid}"), Authorize(Policy = AuthPolicies.AdminOnly)]
public class DeleteGolferEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<DeleteGolferEndpoint> logger) : Endpoint<DeleteGolferRequest>
{
	public override async Task HandleAsync(DeleteGolferRequest req, CancellationToken ct)
	{
		var golferIdToDelete = req.Id;
		var currentGolfer = await currentGolferService.GetCurrentGolferAsync(ct);
		if (currentGolfer is not null && currentGolfer.Id == golferIdToDelete)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Conflict",
				detail: "You cannot deactivate your own admin account.",
				statusCode: StatusCodes.Status409Conflict));
			return;
		}

		// SQL for soft deleting an active golfer
		const string softDeleteSql = @"
            UPDATE golfers 
            SET is_deleted = TRUE, 
                deleted_at = NOW(),
                updated_at = NOW() -- Also update the 'updated_at' timestamp
            WHERE id = @Id AND is_deleted = FALSE;"; // Only soft delete if currently active

		int rowsAffected;

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			rowsAffected = await connection.ExecuteAsync(softDeleteSql, new { Id = golferIdToDelete });
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Error soft deleting golfer with ID {GolferId}", golferIdToDelete);
			var errorProblem = TypedResults.Problem(
				title: "Internal Server Error",
				detail: "An unexpected error occurred while attempting to delete the golfer.",
				statusCode: StatusCodes.Status500InternalServerError
			);
			await Send.ResultAsync(errorProblem);
			return;
		}

		if (rowsAffected == 0)
		{
			// This means no *active* golfer with the given ID was found.
			// It could be that the golfer doesn't exist, or it was already soft-deleted.
			// Returning 404 is appropriate.
			await Send.NotFoundAsync(ct);
			return;
		}

		// Successful soft delete
		logger.LogInformation("Successfully soft-deleted golfer with ID {GolferId}", golferIdToDelete);
		await Send.NoContentAsync(ct); // 204 No Content
	}
}