using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Groups.GroupManagement;

// --- DTOs for this endpoint ---
public class RemoveGolfersFromGroupRequest
{
	[FromRoute]
	public Guid GroupId { get; set; }

	public List<Guid> GolferIds { get; set; } = new();
}

public record RemoveGolfersFromGroupResponse(
	string Message,
	Guid GroupId,
	int RequestedToRemoveCount,
	int SuccessfullyRemovedCount
);

// --- Fluent Validator for RemoveGolfersFromGroupRequest ---
public class RemoveGolfersFromGroupRequestValidator : Validator<RemoveGolfersFromGroupRequest>
{
	public RemoveGolfersFromGroupRequestValidator()
	{
		RuleFor(x => x.GroupId)
			.NotEmpty().WithMessage("GroupId is required.");

		RuleFor(x => x.GolferIds)
			.NotEmpty().WithMessage("At least one GolferId must be provided to remove.")
			.Must(ids => ids.Distinct().Count() == ids.Count).WithMessage("GolferIds list contains duplicates.");

		RuleForEach(x => x.GolferIds)
			.NotEmpty().WithMessage("Each GolferId must be a valid non-empty GUID.");
	}
}


[FastEndpoints.HttpDelete("/groups/{GroupId:guid}/members"), Authorize]
public class RemoveGolfersFromGroupEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<RemoveGolfersFromGroupEndpoint> logger)
	: Endpoint<RemoveGolfersFromGroupRequest, RemoveGolfersFromGroupResponse>
{
	public override async Task HandleAsync(RemoveGolfersFromGroupRequest req, CancellationToken ct)
	{
		var distinctGolferIdsToRemove = req.GolferIds.Distinct().ToList();
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);

		if (currentUserInfo is null || !currentUserInfo.CanScoreGroup(req.GroupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to remove members from this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);

		var groupExists = await connection.ExecuteScalarAsync<bool>(
			new CommandDefinition(
				"SELECT EXISTS (SELECT 1 FROM groups WHERE id = @GroupId AND is_deleted = FALSE);",
				new { req.GroupId },
				cancellationToken: ct));

		if (!groupExists)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Not Found",
				detail: $"Group with ID '{req.GroupId}' not found or is inactive.",
				statusCode: StatusCodes.Status404NotFound));
			return;
		}

		logger.LogInformation("User {Auth0UserId} (GolferId: {GolferId}) authorized to remove members from group {GroupId}.",
			currentUserInfo.Auth0UserId, currentUserInfo.Id, req.GroupId);

		int successfullyRemovedCount = 0;

		if (distinctGolferIdsToRemove.Count != 0)
		{
			await using var transaction = await connection.BeginTransactionAsync(ct);
			try
			{
				// Hard delete from the group_members table
				const string deleteMembersSql = @"
                    DELETE FROM group_members
                    WHERE group_id = @GroupId AND golfer_id = ANY(@GolferIds);";

				successfullyRemovedCount = await connection.ExecuteAsync(deleteMembersSql,
					new { req.GroupId, GolferIds = distinctGolferIdsToRemove },
					transaction);

				await transaction.CommitAsync(ct);
			}
			catch (Exception ex)
			{
				await transaction.RollbackAsync(ct);
				logger.LogError(ex, "Error during transaction while removing golfers from group {GroupId}.", req.GroupId);
				var errorProblem = TypedResults.Problem(title: "Database Error", detail: "An error occurred while removing golfers from the group.", statusCode: StatusCodes.Status500InternalServerError);
				await Send.ResultAsync(errorProblem);
				return;
			}
		}

		var message = $"{successfullyRemovedCount} out of {distinctGolferIdsToRemove.Count} requested golfer(s) were removed from the group.";
		if (successfullyRemovedCount < distinctGolferIdsToRemove.Count)
		{
			message += " Some golfers requested for removal may not have been members.";
		}

		var response = new RemoveGolfersFromGroupResponse(
			Message: message,
			GroupId: req.GroupId,
			RequestedToRemoveCount: distinctGolferIdsToRemove.Count,
			SuccessfullyRemovedCount: successfullyRemovedCount
		);

		await Send.OkAsync(response, ct); // 200 OK with summary, or could be 204 if no body.
	}
}