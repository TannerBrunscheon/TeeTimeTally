using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using System.Net;
using System.Threading.RateLimiting;
using TeeTimeTally.API.Services;
using Xunit;

namespace TeeTimeTally.Tests;

public class RateLimitPoliciesTests
{
	[Theory]
	[InlineData("203.0.113.10")]
	[InlineData("2001:db8::1")]
	public void ResolveClientIpPartitionKey_ReturnsIpString_ForIpv4AndIpv6(string ipText)
	{
		var context = CreateHttpContext(IPAddress.Parse(ipText));

		var key = RateLimitPolicies.ResolveClientIpPartitionKey(context);

		Assert.Equal(ipText, key);
	}

	[Fact]
	public void ResolveClientIpPartitionKey_ReturnsUnknown_WhenRemoteIpIsNull()
	{
		var context = CreateHttpContext(remoteIp: null);

		var key = RateLimitPolicies.ResolveClientIpPartitionKey(context);

		Assert.Equal("unknown", key);
	}

	[Fact]
	public async Task ConfigureRateLimiter_GlobalLimiter_EnforcesPerIpLimitAndIsolatesIps()
	{
		var options = new RateLimiterOptions();
		RateLimitPolicies.ConfigureRateLimiter(options);
		var limiter = options.GlobalLimiter!;
		var ipA = CreateHttpContext(IPAddress.Parse("198.51.100.1"));
		var ipB = CreateHttpContext(IPAddress.Parse("198.51.100.2"));

		for (var i = 0; i < RateLimitPolicies.GlobalPerIpPermitLimit; i++)
		{
			using var lease = await limiter.AcquireAsync(ipA);
			Assert.True(lease.IsAcquired, $"Expected permit {i + 1} for IP A to succeed.");
		}

		using var rejectedLease = await limiter.AcquireAsync(ipA);
		Assert.False(rejectedLease.IsAcquired);

		using var otherIpLease = await limiter.AcquireAsync(ipB);
		Assert.True(otherIpLease.IsAcquired);
	}

	[Fact]
	public async Task ConfigureRateLimiter_Sets429AndRetryAfterHeader_OnRejected()
	{
		var options = new RateLimiterOptions();
		RateLimitPolicies.ConfigureRateLimiter(options);
		Assert.Equal(StatusCodes.Status429TooManyRequests, options.RejectionStatusCode);

		var context = CreateHttpContext(IPAddress.Parse("198.51.100.9"));
		using var lease = new RejectedLeaseStub(TimeSpan.FromSeconds(42.2));
		var rejectedContext = new OnRejectedContext
		{
			HttpContext = context,
			Lease = lease
		};

		await options.OnRejected!(rejectedContext, CancellationToken.None);

		Assert.Equal("43", context.Response.Headers.RetryAfter.ToString());
	}

	private static DefaultHttpContext CreateHttpContext(IPAddress? remoteIp)
	{
		var context = new DefaultHttpContext();
		context.Connection.RemoteIpAddress = remoteIp;
		return context;
	}

	private sealed class RejectedLeaseStub(TimeSpan retryAfter) : RateLimitLease
	{
		public override bool IsAcquired => false;

		public override IEnumerable<string> MetadataNames => [MetadataName.RetryAfter.Name];

		public override bool TryGetMetadata(string metadataName, out object? metadata)
		{
			if (metadataName == MetadataName.RetryAfter.Name)
			{
				metadata = retryAfter;
				return true;
			}

			metadata = null;
			return false;
		}
	}
}
