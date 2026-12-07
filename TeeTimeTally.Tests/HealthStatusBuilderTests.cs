using TeeTimeTally.API.Services;
using Xunit;

namespace TeeTimeTally.Tests;

public class HealthStatusBuilderTests
{
	[Fact]
	public void Build_ReturnsHealthyConnectedPayload_WhenDatabaseIsHealthy()
	{
		var now = new DateTimeOffset(2026, 12, 6, 12, 0, 0, TimeSpan.Zero);

		var result = HealthStatusBuilder.Build(dbHealthy: true, now, "  abc1234  ");

		Assert.Equal("healthy", result.Status);
		Assert.Equal("TeeTimeTally.API", result.Service);
		Assert.Equal("connected", result.Database);
		Assert.Equal(now, result.TimestampUtc);
		Assert.Equal("abc1234", result.CommitSha);
	}

	[Fact]
	public void Build_ReturnsDegradedUnreachablePayload_WhenDatabaseIsUnhealthy()
	{
		var now = new DateTimeOffset(2026, 12, 6, 12, 0, 0, TimeSpan.Zero);

		var result = HealthStatusBuilder.Build(dbHealthy: false, now, "   ");

		Assert.Equal("degraded", result.Status);
		Assert.Equal("TeeTimeTally.API", result.Service);
		Assert.Equal("unreachable", result.Database);
		Assert.Equal(now, result.TimestampUtc);
		Assert.Null(result.CommitSha);
	}
}
