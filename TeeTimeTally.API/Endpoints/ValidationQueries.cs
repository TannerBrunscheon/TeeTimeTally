using Dapper;
using Npgsql;

namespace TeeTimeTally.API.Endpoints;

internal static class ValidationQueries
{
	public static async Task<bool> GroupExistsAndIsActiveAsync(
		NpgsqlDataSource dataSource,
		Guid groupId,
		CancellationToken ct)
	{
		if (groupId == Guid.Empty) return false;
		await using var connection = await dataSource.OpenConnectionAsync(ct);
		return await connection.ExecuteScalarAsync<bool>(
			"SELECT EXISTS (SELECT 1 FROM groups WHERE id = @GroupId AND is_deleted = FALSE);",
			new { GroupId = groupId });
	}

	public static async Task<bool> GolferExistsAndIsActiveAsync(
		NpgsqlDataSource dataSource,
		Guid golferId,
		CancellationToken ct)
	{
		if (golferId == Guid.Empty) return false;
		await using var connection = await dataSource.OpenConnectionAsync(ct);
		return await connection.ExecuteScalarAsync<bool>(
			"SELECT EXISTS (SELECT 1 FROM golfers WHERE id = @GolferId AND is_deleted = FALSE);",
			new { GolferId = golferId });
	}

	public static async Task<bool> CourseExistsAndIsActiveAsync(
		NpgsqlDataSource dataSource,
		Guid courseId,
		CancellationToken ct)
	{
		if (courseId == Guid.Empty) return false;
		await using var connection = await dataSource.OpenConnectionAsync(ct);
		return await connection.ExecuteScalarAsync<bool>(
			"SELECT EXISTS (SELECT 1 FROM courses WHERE id = @CourseId AND is_deleted = FALSE);",
			new { CourseId = courseId });
	}
}
