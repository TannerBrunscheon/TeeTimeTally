using Dapper;
using FastEndpoints;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Npgsql;
using System.Text;
using TeeTimeTally.API.Auth;

namespace TeeTimeTally.API.Endpoints.Admin;

public sealed class ListAdminGolfersRequest
{
	public string? Search { get; set; }
	public bool IncludeDeleted { get; set; } = true;
	public int Limit { get; set; } = 100;
	public int Offset { get; set; } = 0;
}

public sealed record AdminGolferItemResponse(
	Guid Id,
	string? Auth0UserId,
	string FullName,
	string? Email,
	bool IsSystemAdmin,
	bool IsDeleted,
	DateTime? DeletedAt,
	DateTime CreatedAt,
	DateTime UpdatedAt,
	int GroupCount,
	int ScorerGroupCount
);

public sealed class ListAdminGolfersRequestValidator : Validator<ListAdminGolfersRequest>
{
	public ListAdminGolfersRequestValidator()
	{
		RuleFor(x => x.Search).MaximumLength(100).When(x => !string.IsNullOrWhiteSpace(x.Search));
		RuleFor(x => x.Limit).InclusiveBetween(1, 200);
		RuleFor(x => x.Offset).GreaterThanOrEqualTo(0);
	}
}

[HttpGet("/admin/golfers"), Authorize(Policy = AuthPolicies.AdminOnly)]
public class ListAdminGolfersEndpoint(NpgsqlDataSource dataSource, ILogger<ListAdminGolfersEndpoint> logger)
	: Endpoint<ListAdminGolfersRequest, IEnumerable<AdminGolferItemResponse>>
{
	public override async Task HandleAsync(ListAdminGolfersRequest req, CancellationToken ct)
	{
		var sql = new StringBuilder(@"
            SELECT
                g.id AS Id,
                g.auth0_user_id AS Auth0UserId,
                g.full_name AS FullName,
                g.email AS Email,
                g.is_system_admin AS IsSystemAdmin,
                g.is_deleted AS IsDeleted,
                g.deleted_at AS DeletedAt,
                g.created_at AS CreatedAt,
                g.updated_at AS UpdatedAt,
                COALESCE(m.group_count, 0)::int AS GroupCount,
                COALESCE(m.scorer_group_count, 0)::int AS ScorerGroupCount
            FROM golfers g
            LEFT JOIN (
                SELECT
                    gm.golfer_id,
                    COUNT(*) AS group_count,
                    COUNT(*) FILTER (WHERE gm.is_scorer = TRUE) AS scorer_group_count
                FROM group_members gm
                INNER JOIN groups grp ON gm.group_id = grp.id
                WHERE grp.is_deleted = FALSE
                GROUP BY gm.golfer_id
            ) m ON m.golfer_id = g.id
            WHERE 1 = 1");

		var parameters = new DynamicParameters();

		if (!req.IncludeDeleted)
		{
			sql.Append(" AND g.is_deleted = FALSE");
		}

		if (!string.IsNullOrWhiteSpace(req.Search))
		{
			sql.Append(" AND (LOWER(g.full_name) LIKE LOWER(@SearchPattern) OR LOWER(COALESCE(g.email, '')) LIKE LOWER(@SearchPattern))");
			parameters.Add("SearchPattern", $"%{req.Search.Trim()}%");
		}

		sql.Append(" ORDER BY g.is_deleted ASC, g.is_system_admin DESC, g.full_name ASC LIMIT @Limit OFFSET @Offset;");
		parameters.Add("Limit", req.Limit);
		parameters.Add("Offset", req.Offset);

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			var golfers = await connection.QueryAsync<AdminGolferItemResponse>(sql.ToString(), parameters);
			await Send.OkAsync(golfers, ct);
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Error listing golfers for Admin dashboard.");
			await Send.ResultAsync(TypedResults.Problem(
				title: "Database Error",
				detail: "An error occurred while loading golfers.",
				statusCode: StatusCodes.Status500InternalServerError));
		}
	}
}
