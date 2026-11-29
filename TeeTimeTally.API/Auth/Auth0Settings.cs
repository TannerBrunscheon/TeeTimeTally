namespace TeeTimeTally.API.Auth;

public static class Auth0Settings
{
	/// <summary>
	/// Normalizes <c>Auth0:Domain</c> to an issuer URL with a trailing slash
	/// (e.g. <c>https://tenant.us.auth0.com/</c>). Accepts a bare host or a full URL.
	/// </summary>
	public static string? ToAuthority(string? domain)
	{
		if (string.IsNullOrWhiteSpace(domain)) return null;
		var value = domain.Trim();
		if (!value.StartsWith("http://", StringComparison.OrdinalIgnoreCase) &&
			!value.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
		{
			value = $"https://{value}";
		}
		return value.TrimEnd('/') + "/";
	}
}
