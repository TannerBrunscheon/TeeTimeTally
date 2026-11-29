namespace TeeTimeTally.API.Auth;

public static class AuthPolicies
{
	public const string AdminOnly = "AdminOnly";
}

public sealed record CurrentGolferContext(
	Guid Id,
	string Auth0UserId,
	string FullName,
	string Email,
	bool IsSystemAdmin,
	DateTime CreatedAt,
	DateTime UpdatedAt,
	IReadOnlySet<Guid> MemberGroupIds,
	IReadOnlySet<Guid> ScorerGroupIds)
{
	public bool CanScoreGroup(Guid groupId) => IsSystemAdmin || ScorerGroupIds.Contains(groupId);
	public bool CanViewGroup(Guid groupId) => IsSystemAdmin || MemberGroupIds.Contains(groupId);
	public bool IsAnyScorerOrAdmin => IsSystemAdmin || ScorerGroupIds.Count > 0;
}
