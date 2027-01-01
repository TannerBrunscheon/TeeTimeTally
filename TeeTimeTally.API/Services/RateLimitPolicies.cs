using Microsoft.AspNetCore.RateLimiting;
using System.Globalization;
using System.Threading.RateLimiting;

namespace TeeTimeTally.API.Services;

public static class RateLimitPolicies
{
	public const string PublicHealthPolicyName = "PublicHealth";
	public const int GlobalPerIpPermitLimit = 120;
	public const int PublicHealthPerIpPermitLimit = 60;
	public static readonly TimeSpan Window = TimeSpan.FromMinutes(1);

	public static string ResolveClientIpPartitionKey(HttpContext context) =>
		context.Connection.RemoteIpAddress?.ToString() ?? "unknown";

	public static void ConfigureRateLimiter(RateLimiterOptions options)
	{
		options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
		options.OnRejected = (context, _) =>
		{
			var retryAfterSeconds = context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter)
				? Math.Max(1, (int)Math.Ceiling(retryAfter.TotalSeconds))
				: (int)Window.TotalSeconds;

			context.HttpContext.Response.Headers.RetryAfter = retryAfterSeconds.ToString(CultureInfo.InvariantCulture);
			return ValueTask.CompletedTask;
		};

		options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
			RateLimitPartition.GetFixedWindowLimiter(
				ResolveClientIpPartitionKey(httpContext),
				_ => new FixedWindowRateLimiterOptions
				{
					PermitLimit = GlobalPerIpPermitLimit,
					Window = Window,
					QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
					QueueLimit = 0,
					AutoReplenishment = true
				}));

		options.AddPolicy(PublicHealthPolicyName, httpContext =>
			RateLimitPartition.GetFixedWindowLimiter(
				ResolveClientIpPartitionKey(httpContext),
				_ => new FixedWindowRateLimiterOptions
				{
					PermitLimit = PublicHealthPerIpPermitLimit,
					Window = Window,
					QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
					QueueLimit = 0,
					AutoReplenishment = true
				}));
	}
}
