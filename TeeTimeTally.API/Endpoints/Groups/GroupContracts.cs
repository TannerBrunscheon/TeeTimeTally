using Dapper;
using Npgsql;

namespace TeeTimeTally.API.Endpoints.Groups;

public record GroupFinancialConfigurationResponse(
	Guid Id,
	Guid GroupId,
	decimal BuyInAmount,
	string SkinValueFormula,
	string CthPayoutFormula,
	bool IsValidated,
	DateTime CreatedAt,
	DateTime? ValidatedAt
);

public record GroupResponse(
	Guid Id,
	string Name,
	Guid? DefaultCourseId,
	string? DefaultCourseName,
	GroupFinancialConfigurationResponse? ActiveFinancialConfiguration,
	Guid? CreatedByGolferId,
	DateTime CreatedAt,
	DateTime UpdatedAt,
	bool IsDeleted,
	DateTime? DeletedAt
);

internal sealed record GroupFlatRow(
	Guid Id,
	string Name,
	Guid? DefaultCourseId,
	string? DefaultCourseName,
	Guid? CreatedByGolferId,
	DateTime CreatedAt,
	DateTime UpdatedAt,
	bool IsDeleted,
	DateTime? DeletedAt,
	Guid? ActiveConfigId,
	Guid? ActiveConfigGroupId,
	decimal? ActiveConfigBuyInAmount,
	string? ActiveConfigSkinValueFormula,
	string? ActiveConfigCthPayoutFormula,
	bool? ActiveConfigIsValidated,
	DateTime? ActiveConfigCreatedAt,
	DateTime? ActiveConfigValidatedAt)
{
	public GroupResponse ToResponse() => new(
		Id: Id,
		Name: Name,
		DefaultCourseId: DefaultCourseId,
		DefaultCourseName: DefaultCourseName,
		ActiveFinancialConfiguration: ActiveConfigId.HasValue
			? new GroupFinancialConfigurationResponse(
				Id: ActiveConfigId.Value,
				GroupId: ActiveConfigGroupId ?? Id,
				BuyInAmount: ActiveConfigBuyInAmount ?? 0m,
				SkinValueFormula: ActiveConfigSkinValueFormula ?? string.Empty,
				CthPayoutFormula: ActiveConfigCthPayoutFormula ?? string.Empty,
				IsValidated: ActiveConfigIsValidated ?? false,
				CreatedAt: ActiveConfigCreatedAt ?? CreatedAt,
				ValidatedAt: ActiveConfigValidatedAt)
			: null,
		CreatedByGolferId: CreatedByGolferId,
		CreatedAt: CreatedAt,
		UpdatedAt: UpdatedAt,
		IsDeleted: IsDeleted,
		DeletedAt: DeletedAt);
}

internal static class GroupQueries
{
	public const string SelectColumns = @"
        g.id AS Id,
        g.name AS Name,
        g.default_course_id AS DefaultCourseId,
        c.name AS DefaultCourseName,
        g.created_by_golfer_id AS CreatedByGolferId,
        g.created_at AS CreatedAt,
        g.updated_at AS UpdatedAt,
        g.is_deleted AS IsDeleted,
        g.deleted_at AS DeletedAt,
        gfc.id AS ActiveConfigId,
        gfc.group_id AS ActiveConfigGroupId,
        gfc.buy_in_amount AS ActiveConfigBuyInAmount,
        gfc.skin_value_formula AS ActiveConfigSkinValueFormula,
        gfc.cth_payout_formula AS ActiveConfigCthPayoutFormula,
        gfc.is_validated AS ActiveConfigIsValidated,
        gfc.created_at AS ActiveConfigCreatedAt,
        gfc.validated_at AS ActiveConfigValidatedAt";

	private const string SelectByIdSql = $@"
        SELECT {SelectColumns}
        FROM groups g
        LEFT JOIN courses c
            ON g.default_course_id = c.id AND c.is_deleted = FALSE
        LEFT JOIN group_financial_configurations gfc
            ON g.active_financial_configuration_id = gfc.id AND gfc.is_deleted = FALSE
        WHERE g.id = @GroupId AND g.is_deleted = FALSE;";

	public static async Task<GroupResponse?> FetchByIdAsync(NpgsqlConnection connection, Guid groupId, CancellationToken ct)
	{
		var row = await connection.QuerySingleOrDefaultAsync<GroupFlatRow>(
			new CommandDefinition(SelectByIdSql, new { GroupId = groupId }, cancellationToken: ct));
		return row?.ToResponse();
	}
}
