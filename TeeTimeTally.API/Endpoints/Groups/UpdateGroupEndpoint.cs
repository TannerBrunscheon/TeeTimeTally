using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using TeeTimeTally.API.Auth;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.API.Endpoints.Groups;

public record NewFinancialConfigurationDetails(
	decimal BuyInAmount,
	string SkinValueFormula,
	string CthPayoutFormula
);

public class UpdateGroupRequest
{
	[FromRoute]
	public Guid GroupId { get; set; }

	public string? Name { get; set; }
	public Guid? DefaultCourseId { get; set; }
	public Guid? ExistingActiveFinancialConfigurationId { get; set; }
	public NewFinancialConfigurationDetails? NewFinancials { get; set; }
}

file record CurrentGroupData(
	string CurrentName,
	Guid? CurrentDefaultCourseId,
	Guid? CurrentActiveFinancialConfigurationId
);

public class UpdateGroupRequestValidator : Validator<UpdateGroupRequest>
{
	private readonly NpgsqlDataSource _dataSource;

	public UpdateGroupRequestValidator(NpgsqlDataSource dataSource)
	{
		_dataSource = dataSource;

		RuleFor(x => x.GroupId)
			.NotEmpty().WithMessage("GroupId is required.");

		RuleFor(x => x.Name)
			.NotEmpty().WithMessage("Group name cannot be empty if provided.")
			.MaximumLength(100).WithMessage("Group name cannot exceed 100 characters.")
			.MustAsync(async (req, newName, _, cancellationToken) =>
				await IsGroupNameUniqueAsync(newName!, req.GroupId, cancellationToken))
			.WithMessage((_, name) => $"A group with the name '{name}' already exists.")
			.When(x => x.Name != null);

		RuleFor(x => x.DefaultCourseId)
			.MustAsync(async (courseId, cancellationToken) =>
				courseId == null || courseId == Guid.Empty || await CourseExistsAndIsActiveAsync(courseId.Value, cancellationToken))
			.WithMessage("Specified DefaultCourseId does not exist or is not active.")
			.When(x => x.DefaultCourseId.HasValue && x.DefaultCourseId.Value != Guid.Empty);

		RuleFor(x => x.ExistingActiveFinancialConfigurationId)
			.MustAsync(async (req, configId, cancellationToken) =>
				configId == null || configId == Guid.Empty || await FinancialConfigExistsAndIsValidatedForGroupAsync(configId.Value, req.GroupId, cancellationToken))
			.WithMessage("Specified ExistingActiveFinancialConfigurationId does not exist, is not validated, or does not belong to this group.")
			.When(x => x.ExistingActiveFinancialConfigurationId.HasValue && x.ExistingActiveFinancialConfigurationId.Value != Guid.Empty);

		RuleFor(x => x)
			.Must(x => !(x.ExistingActiveFinancialConfigurationId.HasValue && x.NewFinancials != null))
			.WithMessage("Cannot provide both an existing financial configuration ID and new financial details simultaneously.");

		When(x => x.NewFinancials != null, () =>
		{
			RuleFor(x => x.NewFinancials!.BuyInAmount)
				.GreaterThan(0).WithMessage("Buy-in amount must be greater than zero.");
			RuleFor(x => x.NewFinancials!.SkinValueFormula)
				.NotEmpty().WithMessage("Skin value formula cannot be empty.")
				.MaximumLength(255).WithMessage("Skin value formula is too long.");
			RuleFor(x => x.NewFinancials!.CthPayoutFormula)
				.NotEmpty().WithMessage("CTH payout formula cannot be empty.")
				.MaximumLength(255).WithMessage("CTH payout formula is too long.");
		});
	}

	private async Task<bool> CourseExistsAndIsActiveAsync(Guid courseId, CancellationToken token)
	{
		await using var connection = await _dataSource.OpenConnectionAsync(token);
		return await connection.ExecuteScalarAsync<bool>(
			"SELECT EXISTS (SELECT 1 FROM courses WHERE id = @CourseId AND is_deleted = FALSE)",
			new { CourseId = courseId });
	}

	private async Task<bool> FinancialConfigExistsAndIsValidatedForGroupAsync(Guid configId, Guid groupId, CancellationToken token)
	{
		await using var connection = await _dataSource.OpenConnectionAsync(token);
		return await connection.ExecuteScalarAsync<bool>(@"
            SELECT EXISTS (
                SELECT 1 FROM group_financial_configurations
                WHERE id = @ConfigId AND group_id = @GroupId AND is_validated = TRUE AND is_deleted = FALSE
            )", new { ConfigId = configId, GroupId = groupId });
	}

	private async Task<bool> IsGroupNameUniqueAsync(string newName, Guid currentGroupId, CancellationToken token)
	{
		await using var connection = await _dataSource.OpenConnectionAsync(token);
		return await connection.ExecuteScalarAsync<bool>(@"
            SELECT NOT EXISTS (
                SELECT 1 FROM groups
                WHERE LOWER(name) = LOWER(@NewName) AND id <> @CurrentGroupId AND is_deleted = FALSE
            )", new { NewName = newName, CurrentGroupId = currentGroupId });
	}
}

[FastEndpoints.HttpPut("/groups/{GroupId:guid}"), Authorize]
public class UpdateGroupEndpoint(
	NpgsqlDataSource dataSource,
	ICurrentGolferService currentGolferService,
	ILogger<UpdateGroupEndpoint> logger)
	: Endpoint<UpdateGroupRequest, GroupResponse>
{
	public override async Task HandleAsync(UpdateGroupRequest req, CancellationToken ct)
	{
		var groupIdFromRoute = req.GroupId;
		var currentUserInfo = await currentGolferService.GetOrSyncCurrentGolferAsync(ct);

		if (currentUserInfo is null || !currentUserInfo.CanScoreGroup(groupIdFromRoute))
		{
			await Send.ResultAsync(TypedResults.Problem(
				title: "Forbidden",
				detail: "User is not authorized to update this group.",
				statusCode: StatusCodes.Status403Forbidden));
			return;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);

		var currentGroupData = await connection.QuerySingleOrDefaultAsync<CurrentGroupData>(
			"SELECT name AS CurrentName, default_course_id AS CurrentDefaultCourseId, active_financial_configuration_id AS CurrentActiveFinancialConfigurationId FROM groups WHERE id = @GroupId AND is_deleted = FALSE;",
			new { GroupId = groupIdFromRoute });

		if (currentGroupData == null)
		{
			await Send.NotFoundAsync(ct);
			return;
		}

		Guid? targetFinancialConfigId = currentGroupData.CurrentActiveFinancialConfigurationId;
		bool newFinancialsProvidedAndValid = false;

		if (req.NewFinancials != null)
		{
			var (isValid, validationErrors) = await FinancialValidationService.ValidateConfigurationAsync(
				req.NewFinancials.BuyInAmount, req.NewFinancials.SkinValueFormula, req.NewFinancials.CthPayoutFormula, logger);

			if (!isValid)
			{
				logger.LogWarning("New financial configuration validation failed for group {GroupId}: {Errors}", groupIdFromRoute, string.Join("; ", validationErrors));
				await Send.ResultAsync(TypedResults.ValidationProblem(
					title: "New Financial Configuration Validation Failed",
					errors: new Dictionary<string, string[]> { ["NewFinancials"] = validationErrors.ToArray() },
					detail: "The provided new financial configuration is invalid."));
				return;
			}
			newFinancialsProvidedAndValid = true;
		}
		else if (req.ExistingActiveFinancialConfigurationId.HasValue)
		{
			targetFinancialConfigId = req.ExistingActiveFinancialConfigurationId.Value;
		}

		await using var transaction = await connection.BeginTransactionAsync(ct);
		try
		{
			if (newFinancialsProvidedAndValid)
			{
				const string insertFinancialsSql = @"
                    INSERT INTO group_financial_configurations
                        (group_id, buy_in_amount, skin_value_formula, cth_payout_formula, is_validated, validated_at, is_deleted, deleted_at)
                    VALUES (@GroupId, @BuyInAmount, @SkinValueFormula, @CthPayoutFormula, TRUE, NOW(), FALSE, NULL)
                    RETURNING id;";
				targetFinancialConfigId = await connection.ExecuteScalarAsync<Guid>(insertFinancialsSql, new
				{
					GroupId = groupIdFromRoute,
					req.NewFinancials!.BuyInAmount,
					req.NewFinancials.SkinValueFormula,
					req.NewFinancials.CthPayoutFormula
				}, transaction);
			}

			var updateSetClauses = new List<string>();
			var updateParameters = new DynamicParameters();
			updateParameters.Add("GroupId", groupIdFromRoute);
			updateParameters.Add("UpdatedAt", DateTime.UtcNow);

			if (req.Name != null)
			{
				updateSetClauses.Add("name = @Name");
				updateParameters.Add("Name", req.Name);
			}
			if (req.DefaultCourseId.HasValue)
			{
				updateSetClauses.Add("default_course_id = @DefaultCourseId");
				updateParameters.Add("DefaultCourseId", req.DefaultCourseId.Value == Guid.Empty ? (Guid?)null : req.DefaultCourseId.Value);
			}
			if (targetFinancialConfigId.HasValue)
			{
				updateSetClauses.Add("active_financial_configuration_id = @ActiveFinancialConfigId");
				updateParameters.Add("ActiveFinancialConfigId", targetFinancialConfigId.Value);
			}

			if (updateSetClauses.Count != 0)
			{
				updateSetClauses.Add("updated_at = @UpdatedAt");
				string updateGroupSql = $"UPDATE groups SET {string.Join(", ", updateSetClauses)} WHERE id = @GroupId AND is_deleted = FALSE;";
				await connection.ExecuteAsync(updateGroupSql, updateParameters, transaction);
			}

			await transaction.CommitAsync(ct);
		}
		catch (PostgresException ex)
		{
			await transaction.RollbackAsync(ct);
			logger.LogError(ex, "Database error updating group {GroupId}. SQLState: {SqlState}", groupIdFromRoute, ex.SqlState);
			var (title, detail, status) = ex.SqlState switch
			{
				"23505" => ("Conflict", $"A group with the name '{req.Name}' already exists, or another unique constraint was violated.", StatusCodes.Status409Conflict),
				"23503" => ("Bad Request", "Invalid DefaultCourseId or ActiveFinancialConfigurationId. Referenced entity does not exist or is invalid.", StatusCodes.Status400BadRequest),
				_ => ("Database Error", "An unexpected database error occurred while updating the group.", StatusCodes.Status500InternalServerError),
			};
			await Send.ResultAsync(TypedResults.Problem(title: title, detail: detail, statusCode: status));
			return;
		}
		catch (Exception ex)
		{
			await transaction.RollbackAsync(ct);
			logger.LogError(ex, "Unexpected error updating group {GroupId}.", groupIdFromRoute);
			await Send.ResultAsync(TypedResults.Problem(
				title: "Internal Server Error",
				detail: "An unexpected error occurred.",
				statusCode: StatusCodes.Status500InternalServerError));
			return;
		}

		var updatedGroup = await GroupQueries.FetchByIdAsync(connection, groupIdFromRoute, ct);
		if (updatedGroup is null)
		{
			await Send.NotFoundAsync(ct);
			return;
		}

		await Send.OkAsync(updatedGroup, ct);
	}
}
