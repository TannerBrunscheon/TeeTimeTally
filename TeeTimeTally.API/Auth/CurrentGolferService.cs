using Dapper;
using Microsoft.AspNetCore.Authentication;
using Npgsql;
using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text.Json;

namespace TeeTimeTally.API.Auth;

public interface ICurrentGolferService
{
	Task<CurrentGolferContext?> GetCurrentGolferAsync(CancellationToken ct = default);
	Task<CurrentGolferContext?> GetOrSyncCurrentGolferAsync(CancellationToken ct = default);
}

public sealed class CurrentGolferService(
	IHttpContextAccessor httpContextAccessor,
	NpgsqlDataSource dataSource,
	IHttpClientFactory httpClientFactory,
	IConfiguration configuration,
	ILogger<CurrentGolferService> logger) : ICurrentGolferService
{
	private bool _hasLoaded;
	private CurrentGolferContext? _cached;

	private sealed record GolferRow(
		Guid Id,
		string? Auth0UserId,
		string FullName,
		string Email,
		bool IsSystemAdmin,
		bool IsDeleted,
		DateTime CreatedAt,
		DateTime UpdatedAt);

	private sealed record GroupMembershipRow(Guid GroupId, bool IsScorer);

	private sealed record Auth0UserInfoDto(string? Sub, string? Email, string? Name, string? Nickname);

	public async Task<CurrentGolferContext?> GetCurrentGolferAsync(CancellationToken ct = default)
	{
		if (_hasLoaded)
		{
			return _cached;
		}

		var httpContext = httpContextAccessor.HttpContext;
		var auth0UserId = httpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
		if (string.IsNullOrEmpty(auth0UserId))
		{
			return null;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);
		var (golfer, memberships) = await FetchGolferWithMembershipsByAuth0IdAsync(connection, auth0UserId, ct);

		if (golfer is null || golfer.IsDeleted)
		{
			_hasLoaded = true;
			_cached = null;
			return null;
		}

		golfer = await ApplyBootstrapAdminIfConfiguredAsync(connection, golfer, ct);
		_cached = BuildContext(golfer, memberships);
		_hasLoaded = true;
		return _cached;
	}

	public async Task<CurrentGolferContext?> GetOrSyncCurrentGolferAsync(CancellationToken ct = default)
	{
		var existing = await GetCurrentGolferAsync(ct);
		if (existing is not null)
		{
			return existing;
		}

		var httpContext = httpContextAccessor.HttpContext;
		var auth0UserId = httpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
		if (string.IsNullOrEmpty(auth0UserId))
		{
			return null;
		}

		await using var connection = await dataSource.OpenConnectionAsync(ct);

		// Check if a soft-deleted account exists for this Auth0 user — do NOT auto-reactivate deactivated accounts.
		var (existingAny, existingMemberships) = await FetchGolferWithMembershipsByAuth0IdAsync(connection, auth0UserId, ct);
		if (existingAny is not null)
		{
			if (existingAny.IsDeleted)
			{
				logger.LogWarning("Authenticated Auth0 user {Auth0UserId} maps to deactivated golfer {GolferId}.", auth0UserId, existingAny.Id);
				return null;
			}

			existingAny = await ApplyBootstrapAdminIfConfiguredAsync(connection, existingAny, ct);
			_cached = BuildContext(existingAny, existingMemberships);
			_hasLoaded = true;
			return _cached;
		}

		// First-time login: resolve verified email & name from JWT claims or Auth0 /userinfo endpoint.
		var (email, fullName) = await ResolveVerifiedProfileAsync(httpContext!, ct);
		if (string.IsNullOrWhiteSpace(email))
		{
			logger.LogWarning("Could not resolve email for first-time Auth0 user {Auth0UserId}.", auth0UserId);
			return null;
		}

		var normalizedEmail = email.Trim().ToLowerInvariant();
		var normalizedFullName = string.IsNullOrWhiteSpace(fullName) ? normalizedEmail : fullName.Trim();
		var isBootstrapAdmin = MatchesBootstrapAdminEmail(normalizedEmail);

		await using var transaction = await connection.BeginTransactionAsync(ct);
		try
		{
			// 1. Try linking an active unlinked golfer record by email (e.g., created by a group scorer beforehand).
			const string linkByEmailSql = @"
                UPDATE golfers
                SET auth0_user_id = @Auth0UserId,
                    is_system_admin = CASE WHEN @PromoteAdmin THEN TRUE ELSE is_system_admin END,
                    updated_at = NOW()
                WHERE id = (
                    SELECT id FROM golfers
                    WHERE LOWER(email) = LOWER(@Email)
                      AND auth0_user_id IS NULL
                      AND is_deleted = FALSE
                    LIMIT 1
                )
                RETURNING id AS Id, auth0_user_id AS Auth0UserId, full_name AS FullName, email AS Email,
                          is_system_admin AS IsSystemAdmin, is_deleted AS IsDeleted,
                          created_at AS CreatedAt, updated_at AS UpdatedAt;";

			var syncedGolfer = await connection.QuerySingleOrDefaultAsync<GolferRow>(
				new CommandDefinition(
					linkByEmailSql,
					new { Auth0UserId = auth0UserId, Email = normalizedEmail, PromoteAdmin = isBootstrapAdmin },
					transaction,
					cancellationToken: ct));

			if (syncedGolfer is null)
			{
				// 2. Create a new golfer profile.
				const string insertGolferSql = @"
                    INSERT INTO golfers (auth0_user_id, full_name, email, is_system_admin, is_deleted, deleted_at)
                    VALUES (@Auth0UserId, @FullName, @Email, @IsSystemAdmin, FALSE, NULL)
                    RETURNING id AS Id, auth0_user_id AS Auth0UserId, full_name AS FullName, email AS Email,
                              is_system_admin AS IsSystemAdmin, is_deleted AS IsDeleted,
                              created_at AS CreatedAt, updated_at AS UpdatedAt;";

				syncedGolfer = await connection.QuerySingleAsync<GolferRow>(
					new CommandDefinition(
						insertGolferSql,
						new
						{
							Auth0UserId = auth0UserId,
							FullName = normalizedFullName,
							Email = normalizedEmail,
							IsSystemAdmin = isBootstrapAdmin
						},
						transaction,
						cancellationToken: ct));

				logger.LogInformation("Created new golfer profile {GolferId} for first-time Auth0 user {Auth0UserId}.", syncedGolfer.Id, auth0UserId);
			}
			else
			{
				logger.LogInformation("Linked existing unlinked golfer {GolferId} to Auth0 user {Auth0UserId}.", syncedGolfer.Id, auth0UserId);
			}

			await transaction.CommitAsync(ct);

			_cached = await BuildContextAsync(connection, syncedGolfer, ct);
			_hasLoaded = true;
			return _cached;
		}
		catch (PostgresException ex) when (ex.SqlState == "23505")
		{
			// Concurrent first-login request already created/linked the row — roll back and re-read.
			await transaction.RollbackAsync(ct);
			var (raced, racedMemberships) = await FetchGolferWithMembershipsByAuth0IdAsync(connection, auth0UserId, ct);
			if (raced is not null && !raced.IsDeleted)
			{
				_cached = BuildContext(raced, racedMemberships);
				_hasLoaded = true;
				return _cached;
			}

			logger.LogWarning(ex, "Unique constraint conflict while syncing golfer profile for Auth0 user {Auth0UserId}.", auth0UserId);
			return null;
		}
	}

	private static async Task<(GolferRow? Golfer, List<GroupMembershipRow> Memberships)> FetchGolferWithMembershipsByAuth0IdAsync(
		NpgsqlConnection connection,
		string auth0UserId,
		CancellationToken ct)
	{
		const string sql = @"
            SELECT id AS Id, auth0_user_id AS Auth0UserId, full_name AS FullName, email AS Email,
                   is_system_admin AS IsSystemAdmin, is_deleted AS IsDeleted,
                   created_at AS CreatedAt, updated_at AS UpdatedAt
            FROM golfers
            WHERE auth0_user_id = @Auth0UserId;

            SELECT gm.group_id AS GroupId, gm.is_scorer AS IsScorer
            FROM group_members gm
            INNER JOIN groups g ON gm.group_id = g.id
            INNER JOIN golfers go ON gm.golfer_id = go.id
            WHERE go.auth0_user_id = @Auth0UserId AND g.is_deleted = FALSE;";

		await using var grid = await connection.QueryMultipleAsync(
			new CommandDefinition(sql, new { Auth0UserId = auth0UserId }, cancellationToken: ct));

		var golfer = await grid.ReadSingleOrDefaultAsync<GolferRow>();
		var memberships = golfer is null
			? []
			: (await grid.ReadAsync<GroupMembershipRow>()).ToList();

		return (golfer, memberships);
	}

	private async Task<GolferRow> ApplyBootstrapAdminIfConfiguredAsync(NpgsqlConnection connection, GolferRow golfer, CancellationToken ct)
	{
		if (golfer.IsSystemAdmin || !MatchesBootstrapAdminEmail(golfer.Email))
		{
			return golfer;
		}

		const string promoteSql = @"
            UPDATE golfers
            SET is_system_admin = TRUE, updated_at = NOW()
            WHERE id = @Id AND is_deleted = FALSE
            RETURNING id AS Id, auth0_user_id AS Auth0UserId, full_name AS FullName, email AS Email,
                      is_system_admin AS IsSystemAdmin, is_deleted AS IsDeleted,
                      created_at AS CreatedAt, updated_at AS UpdatedAt;";

		var updated = await connection.QuerySingleOrDefaultAsync<GolferRow>(
			new CommandDefinition(promoteSql, new { golfer.Id }, cancellationToken: ct));
		if (updated is not null)
		{
			logger.LogInformation("Promoted golfer {GolferId} to System Admin via Auth:BootstrapAdminEmail.", golfer.Id);
			return updated;
		}

		return golfer;
	}

	private bool MatchesBootstrapAdminEmail(string? email)
	{
		var bootstrapEmail = configuration["Auth:BootstrapAdminEmail"];
		return !string.IsNullOrWhiteSpace(bootstrapEmail)
			&& !string.IsNullOrWhiteSpace(email)
			&& string.Equals(bootstrapEmail.Trim(), email.Trim(), StringComparison.OrdinalIgnoreCase);
	}

	private static async Task<CurrentGolferContext> BuildContextAsync(NpgsqlConnection connection, GolferRow golfer, CancellationToken ct)
	{
		const string membershipsSql = @"
            SELECT gm.group_id AS GroupId, gm.is_scorer AS IsScorer
            FROM group_members gm
            INNER JOIN groups g ON gm.group_id = g.id
            WHERE gm.golfer_id = @GolferId AND g.is_deleted = FALSE;";

		var memberships = (await connection.QueryAsync<GroupMembershipRow>(
			new CommandDefinition(membershipsSql, new { GolferId = golfer.Id }, cancellationToken: ct))).ToList();

		return BuildContext(golfer, memberships);
	}

	private static CurrentGolferContext BuildContext(GolferRow golfer, List<GroupMembershipRow> memberships)
	{
		var memberGroupIds = memberships.Select(m => m.GroupId).ToHashSet();
		var scorerGroupIds = memberships.Where(m => m.IsScorer).Select(m => m.GroupId).ToHashSet();

		return new CurrentGolferContext(
			Id: golfer.Id,
			Auth0UserId: golfer.Auth0UserId!,
			FullName: golfer.FullName,
			Email: golfer.Email,
			IsSystemAdmin: golfer.IsSystemAdmin,
			CreatedAt: golfer.CreatedAt,
			UpdatedAt: golfer.UpdatedAt,
			MemberGroupIds: memberGroupIds,
			ScorerGroupIds: scorerGroupIds);
	}

	private async Task<(string? Email, string? FullName)> ResolveVerifiedProfileAsync(HttpContext httpContext, CancellationToken ct)
	{
		var emailClaim = httpContext.User.FindFirstValue(ClaimTypes.Email) ?? httpContext.User.FindFirstValue("email");
		var nameClaim = httpContext.User.FindFirstValue(ClaimTypes.Name) ?? httpContext.User.FindFirstValue("name");

		if (!string.IsNullOrWhiteSpace(emailClaim))
		{
			return (emailClaim, nameClaim);
		}

		var auth0Domain = Auth0Settings.ToAuthority(configuration["Auth0:Domain"]);
		if (string.IsNullOrWhiteSpace(auth0Domain))
		{
			logger.LogError("Auth0:Domain is not configured; cannot call /userinfo.");
			return (null, null);
		}

		var accessToken = await httpContext.GetTokenAsync("access_token");
		if (string.IsNullOrWhiteSpace(accessToken))
		{
			var authHeader = httpContext.Request.Headers.Authorization.ToString();
			if (authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
			{
				accessToken = authHeader["Bearer ".Length..].Trim();
			}
		}

		if (string.IsNullOrWhiteSpace(accessToken))
		{
			return (null, null);
		}

		try
		{
			var userInfoUrl = $"{auth0Domain.TrimEnd('/')}/userinfo";
			var client = httpClientFactory.CreateClient("Auth0UserInfo");
			using var request = new HttpRequestMessage(HttpMethod.Get, userInfoUrl);
			request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

			using var response = await client.SendAsync(request, ct);
			if (!response.IsSuccessStatusCode)
			{
				logger.LogWarning("Auth0 /userinfo returned {StatusCode} during first-login profile sync.", response.StatusCode);
				return (null, null);
			}

			var json = await response.Content.ReadAsStringAsync(ct);
			var userInfo = JsonSerializer.Deserialize<Auth0UserInfoDto>(json, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
			return (userInfo?.Email, userInfo?.Name ?? userInfo?.Nickname);
		}
		catch (Exception ex)
		{
			logger.LogError(ex, "Exception calling Auth0 /userinfo during first-login profile sync.");
			return (null, null);
		}
	}
}
