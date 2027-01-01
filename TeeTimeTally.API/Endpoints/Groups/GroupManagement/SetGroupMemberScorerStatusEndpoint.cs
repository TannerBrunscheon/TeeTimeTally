using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Groups.GroupManagement;

// --- DTOs for this endpoint ---
public class SetGroupMemberScorerStatusRequest
{
	[FromRoute]
	public Guid GroupId { get; set; }

	[FromRoute]
	public Guid MemberGolferId { get; set; }

	public bool IsScorer { get; set; } // From request body
}

// Re-using GroupMemberResponse definition or define here for co-location
public record SetGroupMemberScorerStatusResponse(
	Guid GolferId,
	string FullName,
	string Email,
	bool IsScorer, // The updated scorer status for this group
	DateTime JoinedAt
);


// --- Fluent Validator for SetGroupMemberScorerStatusRequest ---
public class SetGroupMemberScorerStatusRequestValidator : Validator<SetGroupMemberScorerStatusRequest>
{
	public SetGroupMemberScorerStatusRequestValidator()
	{
		RuleFor(x => x.GroupId)
			.NotEmpty().WithMessage("GroupId is required.");

		RuleFor(x => x.MemberGolferId)
			.NotEmpty().WithMessage("MemberGolferId is required.");
	}
}


[FastEndpoints.HttpPut("/groups/{GroupId:guid}/members/{MemberGolferId:guid}/scorer-status"), Authorize]
public class SetGroupMemberScorerStatusEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<SetGroupMemberScorerStatusEndpoint> logger)
	: Endpoint<SetGroupMemberScorerStatusRequest, SetGroupMemberScorerStatusResponse>
{
	public override async Task HandleAsync(SetGroupMemberScorerStatusRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null || !currentUserInfo.CanScoreGroup(req.GroupId))
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "User is not authorized to manage scorer status for this group.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		var auth0UserId = currentUserInfo.Auth0UserId;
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
				detail: $"Target group with ID '{req.GroupId}' not found or is inactive.",
				statusCode: StatusCodes.Status404NotFound));
			return;
		}

		var golferExists = await connection.ExecuteScalarAsync<bool>(
			new CommandDefinition(
				"SELECT EXISTS (SELECT 1 FROM golfers WHERE id = @MemberGolferId AND is_deleted = FALSE);",
				new { req.MemberGolferId },
				cancellationToken: ct));

		if (!golferExists)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Not Found",
				detail: $"Target golfer with ID '{req.MemberGolferId}' not found or is inactive.",
				statusCode: StatusCodes.Status404NotFound));
			return;
		}

		logger.LogInformation("User {Auth0UserId} (GolferId: {GolferId}) authorized to manage scorer status for group {GroupId}, member {MemberGolferId}.",
			auth0UserId, currentUserInfo.Id, req.GroupId, req.MemberGolferId);

		// --- Database Operation (Update is_scorer flag) ---
		await using var transaction = await connection.BeginTransactionAsync(ct);
		int rowsAffected;
		try
		{
			const string updateScorerSql = @"
                UPDATE group_members
                SET is_scorer = @IsScorer
                WHERE group_id = @GroupId AND golfer_id = @MemberGolferId;";

			rowsAffected = await connection.ExecuteAsync(updateScorerSql,
				new { req.IsScorer, req.GroupId, req.MemberGolferId },
				transaction);

			if (rowsAffected > 0)
			{
				// Also update the group's updated_at timestamp as its roles/memberships have changed
				await connection.ExecuteAsync(
					"UPDATE groups SET updated_at = NOW() WHERE id = @GroupId;",
					new { req.GroupId }, transaction);
			}

			await transaction.CommitAsync(ct);
		}
		catch (Exception ex)
		{
			await transaction.RollbackAsync(ct);
			logger.LogError(ex, "Error updating scorer status for member {MemberGolferId} in group {GroupId}.", req.MemberGolferId, req.GroupId);
			var errorProblem = TypedResults.Problem(title: "Database Error", detail: "An error occurred while updating scorer status.", statusCode: StatusCodes.Status500InternalServerError);
			await Send.ResultAsync(errorProblem);
			return;
		}

		if (rowsAffected == 0)
		{
			logger.LogWarning("No group member record found for Golfer {MemberGolferId} in Group {GroupId} during update.", req.MemberGolferId, req.GroupId);
			var notFoundProblem = TypedResults.Problem(title: "Not Found", detail: $"Golfer ID '{req.MemberGolferId}' is not a member of group ID '{req.GroupId}'.", statusCode: StatusCodes.Status404NotFound);
			await Send.ResultAsync(notFoundProblem);
			return;
		}

		// Fetch the updated member details to return
		const string selectMemberSql = @"
            SELECT
                gm.golfer_id AS GolferId,
                g.full_name AS FullName,
                g.email AS Email,
                gm.is_scorer AS IsScorer,
                gm.joined_at AS JoinedAt
            FROM group_members gm
            INNER JOIN golfers g ON gm.golfer_id = g.id
            WHERE gm.group_id = @GroupId AND gm.golfer_id = @MemberGolferId AND g.is_deleted = FALSE;";

		var updatedMemberResponse = await connection.QuerySingleOrDefaultAsync<SetGroupMemberScorerStatusResponse>(selectMemberSql,
			new { req.GroupId, req.MemberGolferId });

		if (updatedMemberResponse == null)
		{
			logger.LogError("Failed to retrieve updated member details for Golfer {MemberGolferId} in Group {GroupId} after update.", req.MemberGolferId, req.GroupId);
			var fetchErrorProblem = TypedResults.Problem(title: "Server Error", detail: "Successfully updated scorer status but failed to retrieve confirmation details.", statusCode: StatusCodes.Status500InternalServerError);
			await Send.ResultAsync(fetchErrorProblem);
			return;
		}

		logger.LogInformation("Scorer status for member {MemberGolferId} in group {GroupId} updated to {IsScorer} by user {Auth0UserId}.",
			req.MemberGolferId, req.GroupId, req.IsScorer, auth0UserId);
		await Send.OkAsync(updatedMemberResponse, ct);
	}
}