using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Groups.GroupManagement;

// --- DTOs for this endpoint ---
public class AddGolfersToGroupRequest
{
	[FromRoute]
	public Guid GroupId { get; set; }
	public List<Guid> GolferIds { get; set; } = new();
}

public record AddGolfersToGroupResponse(
	string Message,
	Guid GroupId,
	int GolfersRequestedCount,
	int GolfersSuccessfullyAddedCount,
	List<Guid> GolfersAlreadyMembers
);

// Helper for checking if user is a scorer for the group

// --- Fluent Validator for AddGolfersToGroupRequest ---
public class AddGolfersToGroupRequestValidator : Validator<AddGolfersToGroupRequest>
{
	public AddGolfersToGroupRequestValidator()
	{
		RuleFor(x => x.GroupId)
			.NotEmpty().WithMessage("GroupId is required.");

		RuleFor(x => x.GolferIds)
			.NotEmpty().WithMessage("At least one GolferId must be provided.")
			.Must(ids => ids.Distinct().Count() == ids.Count).WithMessage("GolferIds list contains duplicates.");

		RuleForEach(x => x.GolferIds)
			.NotEmpty().WithMessage("Each GolferId must be a valid non-empty GUID.");
	}
}


[FastEndpoints.HttpPost("/groups/{GroupId:guid}/members"), Authorize]
public class AddGolfersToGroupEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<AddGolfersToGroupEndpoint> logger)
	: Endpoint<AddGolfersToGroupRequest, AddGolfersToGroupResponse>
{
	public override async Task HandleAsync(AddGolfersToGroupRequest req, CancellationToken ct)
	{
		var distinctGolferIds = req.GolferIds.Distinct().ToList();
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);

		if (currentUserInfo is null || !currentUserInfo.CanScoreGroup(req.GroupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to add members to this group.", statusCode: StatusCodes.Status403Forbidden));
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

		var existingActiveCount = await connection.ExecuteScalarAsync<int>(
			new CommandDefinition(
				"SELECT COUNT(DISTINCT id) FROM golfers WHERE id = ANY(@GolferIds) AND is_deleted = FALSE;",
				new { GolferIds = distinctGolferIds },
				cancellationToken: ct));

		if (existingActiveCount != distinctGolferIds.Count)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Bad Request",
				detail: "One or more provided GolferIds do not correspond to existing, active golfers.",
				statusCode: StatusCodes.Status400BadRequest));
			return;
		}

		logger.LogInformation("User {UserId} (GolferId: {GolferId}, IsAdmin: {IsAdmin}) authorized to add members to group {GroupId}.",
			currentUserInfo.Auth0UserId, currentUserInfo.Id, currentUserInfo.IsSystemAdmin, req.GroupId);

		var golfersSuccessfullyAddedCount = 0;
		var golfersAlreadyMembers = new List<Guid>();

		if (distinctGolferIds.Count != 0)
		{
			await using var transaction = await connection.BeginTransactionAsync(ct);
			try
			{
				const string insertMemberSql = @"
                    INSERT INTO group_members (group_id, golfer_id, is_scorer, joined_at)
                    VALUES (@GroupId, @GolferId, FALSE, NOW()) 
                    ON CONFLICT (group_id, golfer_id) DO NOTHING;";

				foreach (var golferId in distinctGolferIds)
				{
					var rowsAffected = await connection.ExecuteAsync(insertMemberSql,
						new { req.GroupId, GolferId = golferId },
						transaction);

					if (rowsAffected > 0)
					{
						golfersSuccessfullyAddedCount++;
					}
					else
					{
						golfersAlreadyMembers.Add(golferId);
					}
				}
				await transaction.CommitAsync(ct);
			}
			catch (Exception ex)
			{
				await transaction.RollbackAsync(ct);
				logger.LogError(ex, "Error during transaction while adding golfers to group {GroupId}.", req.GroupId);
				var errorProblem = TypedResults.Problem(title: "Database Error", detail: "An error occurred while adding golfers to the group.", statusCode: StatusCodes.Status500InternalServerError);
				await Send.ResultAsync(errorProblem);
				return;
			}
		}

		var message = $"Processed {distinctGolferIds.Count} unique golfer IDs. {golfersSuccessfullyAddedCount} added.";
		if (golfersAlreadyMembers.Count != 0) message += $" {golfersAlreadyMembers.Count} were already members.";

		var finalResponse = new AddGolfersToGroupResponse(
			Message: message,
			GroupId: req.GroupId,
			GolfersRequestedCount: req.GolferIds.Distinct().Count(),
			GolfersSuccessfullyAddedCount: golfersSuccessfullyAddedCount,
			GolfersAlreadyMembers: golfersAlreadyMembers
		);

		await Send.OkAsync(finalResponse, ct);
	}
}