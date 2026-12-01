using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Groups;

public record CreateGroupFinancialConfigurationInputDTO(
	decimal BuyInAmount,
	string SkinValueFormula,
	string CthPayoutFormula
);

public record CreateGroupRequest(
	string Name,
	Guid? DefaultCourseId,
	CreateGroupFinancialConfigurationInputDTO? OptionalInitialFinancials
);

public class CreateGroupRequestValidator : Validator<CreateGroupRequest>
{
	private readonly NpgsqlDataSource _dataSource;

	public CreateGroupRequestValidator(NpgsqlDataSource dataSource)
	{
		_dataSource = dataSource;

		RuleFor(x => x.Name)
			.NotEmpty().WithMessage("Group name is required.")
			.MaximumLength(100).WithMessage("Group name cannot exceed 100 characters.")
			.MustAsync(async (name, ct) => string.IsNullOrWhiteSpace(name) || await IsGroupNameUniqueAsync(name, ct))
			.WithMessage("A group with this name already exists.");

		RuleFor(x => x.DefaultCourseId)
			.MustAsync(async (courseId, ct) =>
				!courseId.HasValue || await ValidationQueries.CourseExistsAndIsActiveAsync(_dataSource, courseId.Value, ct))
			.WithMessage("Selected default course does not exist or is deleted.");

		When(x => x.OptionalInitialFinancials != null, () =>
		{
			RuleFor(x => x.OptionalInitialFinancials!.BuyInAmount)
				.GreaterThan(0).WithMessage("Buy-in amount must be greater than zero.");
			RuleFor(x => x.OptionalInitialFinancials!.SkinValueFormula)
				.NotEmpty().WithMessage("Skin value formula cannot be empty.")
				.MaximumLength(255).WithMessage("Skin value formula is too long.");
			RuleFor(x => x.OptionalInitialFinancials!.CthPayoutFormula)
				.NotEmpty().WithMessage("CTH payout formula cannot be empty.")
				.MaximumLength(255).WithMessage("CTH payout formula is too long.");
		});
	}

	private async Task<bool> IsGroupNameUniqueAsync(string name, CancellationToken ct)
	{
		await using var connection = await _dataSource.OpenConnectionAsync(ct);
		return await connection.ExecuteScalarAsync<bool>(@"
            SELECT NOT EXISTS (
                SELECT 1 FROM groups
                WHERE LOWER(name) = LOWER(@Name) AND is_deleted = FALSE
            )", new { Name = name.Trim() });
	}
}

[HttpPost("/groups"), Authorize]
public class CreateGroupEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<CreateGroupEndpoint> logger) : Endpoint<CreateGroupRequest, GroupResponse>
{
	public override async Task HandleAsync(CreateGroupRequest req, CancellationToken ct)
	{
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);
		if (currentUserInfo is null)
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Forbidden",
				detail: "User profile not found or inactive.",
				statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		Guid newGroupId = Guid.NewGuid();
		await using var connection = await dataSource.OpenConnectionAsync(ct);
		await using var transaction = await connection.BeginTransactionAsync(ct);

		try
		{
			const string insertGroupSql = @"
                INSERT INTO groups (id, name, default_course_id, created_by_golfer_id, active_financial_configuration_id)
                VALUES (@Id, @Name, @DefaultCourseId, @CreatedByGolferId, NULL)
                RETURNING id;";

			await connection.ExecuteScalarAsync<Guid>(insertGroupSql, new
			{
				Id = newGroupId,
				Name = req.Name.Trim(),
				req.DefaultCourseId,
				CreatedByGolferId = currentUserInfo.Id
			}, transaction);

			// Auto-enroll the group creator as a Scorer for the new group (D1)
			const string enrollCreatorSql = @"
                INSERT INTO group_members (group_id, golfer_id, is_scorer, joined_at)
                VALUES (@GroupId, @GolferId, TRUE, NOW())
                ON CONFLICT (group_id, golfer_id) DO UPDATE SET is_scorer = TRUE;";

			await connection.ExecuteAsync(enrollCreatorSql, new
			{
				GroupId = newGroupId,
				GolferId = currentUserInfo.Id
			}, transaction);

			if (req.OptionalInitialFinancials != null)
			{
				var validationResult = await FinancialValidationService.ValidateConfigurationAsync(
					req.OptionalInitialFinancials.BuyInAmount,
					req.OptionalInitialFinancials.SkinValueFormula,
					req.OptionalInitialFinancials.CthPayoutFormula,
					logger);

				if (!validationResult.IsValid)
				{
					var errorsDict = new Dictionary<string, string[]>();
					if (validationResult.Errors.Count != 0)
					{
						errorsDict["OptionalInitialFinancials"] = validationResult.Errors.ToArray();
					}

					await Send.ResultAsync(TypedResults.ValidationProblem(
						title: "Financial Configuration Validation Failed",
						errors: errorsDict,
						detail: "The provided initial financial configuration is invalid."));
					await transaction.RollbackAsync(ct);
					return;
				}

				const string insertFinancialsSql = @"
                    INSERT INTO group_financial_configurations
                        (group_id, buy_in_amount, skin_value_formula, cth_payout_formula, is_validated, validated_at)
                    VALUES (@GroupId, @BuyInAmount, @SkinValueFormula, @CthPayoutFormula, TRUE, NOW())
                    RETURNING id;";

				var newFinancialConfigId = await connection.ExecuteScalarAsync<Guid>(insertFinancialsSql, new
				{
					GroupId = newGroupId,
					req.OptionalInitialFinancials.BuyInAmount,
					req.OptionalInitialFinancials.SkinValueFormula,
					req.OptionalInitialFinancials.CthPayoutFormula
				}, transaction);

				await connection.ExecuteAsync(
					"UPDATE groups SET active_financial_configuration_id = @ActiveFinancialConfigId WHERE id = @GroupId;",
					new { ActiveFinancialConfigId = newFinancialConfigId, GroupId = newGroupId },
					transaction);
			}

			await transaction.CommitAsync(ct);

			var createdGroup = await GroupQueries.FetchByIdAsync(connection, newGroupId, ct);
			if (createdGroup is null)
			{
				await Send.ResultAsync(TypedResults.Problem(
					title: "Fetch Error",
					detail: "Could not retrieve the newly created group.",
					statusCode: StatusCodes.Status500InternalServerError));
				return;
			}

			await Send.CreatedAtAsync<GetGroupByIdEndpoint>(
				routeValues: new { createdGroup.Id },
				responseBody: createdGroup,
				cancellation: ct);
		}
		catch (PostgresException ex)
		{
			await transaction.RollbackAsync(ct);
			logger.LogError(ex, "Database error during group creation transaction. SQLState: {SqlState}", ex.SqlState);
			var (title, detail, status) = ex.SqlState switch
			{
				"23505" => ("Conflict", $"A group with the name '{req.Name}' already exists or another unique constraint was violated.", StatusCodes.Status409Conflict),
				"23503" => ("Bad Request", "Referenced default course or golfer does not exist.", StatusCodes.Status400BadRequest),
				_ => ("Database Error", "An unexpected database error occurred.", StatusCodes.Status500InternalServerError)
			};
			await Send.ResultAsync(TypedResults.Problem(title: title, detail: detail, statusCode: status));
		}
		catch (Exception ex)
		{
			await transaction.RollbackAsync(ct);
			logger.LogError(ex, "Unexpected error during group creation transaction.");
			await Send.ResultAsync(TypedResults.Problem(
				title: "Internal Server Error",
				detail: "An unexpected error occurred.",
				statusCode: StatusCodes.Status500InternalServerError));
		}
	}
}
