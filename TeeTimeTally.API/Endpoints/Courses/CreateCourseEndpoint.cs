using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Courses;

public record CreateCourseRequest(string Name, int CthHoleNumber);
public record CreateCourseResponse(Guid Id, string Name, short CthHoleNumber, DateTime CreatedAt, DateTime UpdatedAt);

public class CreateCourseRequestValidator : Validator<CreateCourseRequest>
{
	public CreateCourseRequestValidator()
	{
		RuleFor(x => x.Name)
			.NotEmpty().WithMessage("Course name is required.")
			.MaximumLength(100).WithMessage("Course name cannot exceed 100 characters.");

		RuleFor(x => x.CthHoleNumber)
			.InclusiveBetween(1, 18).WithMessage("CTH hole number must be between 1 and 18.");
	}
}

[HttpPost("/courses"), Authorize(Policy = AuthPolicies.AdminOnly)]
public class CreateCourseEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<CreateCourseEndpoint> logger) : Endpoint<CreateCourseRequest, CreateCourseResponse>
{
	public override async Task HandleAsync(CreateCourseRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null || !currentUserInfo.IsSystemAdmin)
		{
			await Send.ResultAsync(TypedResults.Problem(title: "Forbidden", detail: "Only System Admins can create courses.", statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);

		const string sql = @"
            INSERT INTO courses (name, cth_hole_number, created_by_golfer_id)
            VALUES (@Name, @CthHoleNumber, @CreatedByGolferId)
            RETURNING id AS Id, 
                      name AS Name, 
                      cth_hole_number AS CthHoleNumber, 
                      created_at AS CreatedAt, 
                      updated_at AS UpdatedAt;";

		CreateCourseResponse? createdCourseResponse;

		try
		{
			createdCourseResponse = await connection.QuerySingleOrDefaultAsync<CreateCourseResponse>(sql, new
			{
				Name = req.Name.Trim(),
				req.CthHoleNumber,
				CreatedByGolferId = currentUserInfo.Id
			});
		}
		catch (PostgresException ex)
		{
			logger.LogError(ex, "Database error creating course. SQLState: {SqlState}", ex.SqlState);
			if (ex.SqlState == "23505") // Unique violation for course name
			{
				var conflictProblem = TypedResults.Problem(
					title: "Conflict",
					detail: $"A course with the name '{req.Name}' already exists.",
					statusCode: StatusCodes.Status409Conflict,
					extensions: new Dictionary<string, object?> { { "conflictingField", nameof(req.Name) } }
				);
				await Send.ResultAsync(conflictProblem);
				return; // Explicit return after SendResultAsync
			}

			var dbErrorProblem = TypedResults.Problem(
				title: "Database Error",
				detail: "An unexpected database error occurred while creating the course.",
				statusCode: StatusCodes.Status500InternalServerError
			);
			await Send.ResultAsync(dbErrorProblem);
			return; // Explicit return
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Unexpected error creating course.");
			var generalErrorProblem = TypedResults.Problem(
				title: "Internal Server Error",
				detail: "An unexpected error occurred.",
				statusCode: StatusCodes.Status500InternalServerError
			);
			await Send.ResultAsync(generalErrorProblem);
			return; // Explicit return
		}

		if (createdCourseResponse == null)
		{
			logger.LogWarning("Course creation did not return a course record after insert, for request: {@Request}", req);
			var creationErrorProblem = TypedResults.Problem(
				title: "Creation Error",
				detail: "Failed to create the course or retrieve creation details.",
				statusCode: StatusCodes.Status500InternalServerError
			);
			await Send.ResultAsync(creationErrorProblem);
			return; // Explicit return
		}

		// Send 201 Created for success
		await Send.CreatedAtAsync<GetCourseByIdEndpoint>(
			routeValues: new { createdCourseResponse.Id },
			responseBody: createdCourseResponse,
			cancellation: ct);
	}
}
