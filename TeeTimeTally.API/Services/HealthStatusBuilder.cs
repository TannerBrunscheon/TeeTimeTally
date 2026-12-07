using Npgsql;

namespace TeeTimeTally.API.Services;

public sealed record HealthStatusResponse(
	string Status,
	string Service,
	string Database,
	DateTimeOffset TimestampUtc,
	string? CommitSha = null);

public sealed record HealthCheckResult(bool IsHealthy, HealthStatusResponse Payload);

public static class HealthStatusBuilder
{
	public static HealthStatusResponse Build(
		bool dbHealthy,
		DateTimeOffset utcNow,
		string? commitSha = null)
	{
		var normalizedSha = string.IsNullOrWhiteSpace(commitSha) ? null : commitSha.Trim();

		return dbHealthy
			? new HealthStatusResponse("healthy", "TeeTimeTally.API", "connected", utcNow, normalizedSha)
			: new HealthStatusResponse("degraded", "TeeTimeTally.API", "unreachable", utcNow, normalizedSha);
	}

	public static string? ResolveRuntimeCommitSha() =>
		Environment.GetEnvironmentVariable("RAILWAY_GIT_COMMIT_SHA") is { Length: > 0 } sha
			? sha.Trim()
			: null;

	public static async Task<HealthCheckResult> EvaluateAsync(
		NpgsqlDataSource dataSource,
		CancellationToken ct)
	{
		var commitSha = ResolveRuntimeCommitSha();

		try
		{
			await using var connection = await dataSource.OpenConnectionAsync(ct);
			await using var command = new NpgsqlCommand("SELECT 1;", connection);
			_ = await command.ExecuteScalarAsync(ct);
			return new HealthCheckResult(true, Build(true, DateTimeOffset.UtcNow, commitSha));
		}
		catch
		{
			return new HealthCheckResult(false, Build(false, DateTimeOffset.UtcNow, commitSha));
		}
	}
}
