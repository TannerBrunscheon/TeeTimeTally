using Microsoft.Extensions.Logging.Abstractions;
using TeeTimeTally.API.Services;

namespace TeeTimeTally.Tests;

public class FinancialValidationServiceTests
{
    private static Task<FinancialSimulationResult> Simulate(decimal buyIn, string skin, string cth) =>
        FinancialValidationService.SimulateConfigurationAsync(buyIn, skin, cth, NullLogger.Instance);

    [Fact]
    public async Task ValidConfiguration_SimulatesAllPlayerCounts6To30()
    {
        var result = await Simulate(20m, "2 + ([roundPlayers] - 6) * 0.5", "[roundPlayers] * 1");

        Assert.True(result.IsValid, string.Join("; ", result.Errors));
        Assert.Empty(result.Errors);
        Assert.Equal(25, result.Simulations.Count);
        Assert.Equal(6, result.Simulations.First().PlayerCount);
        Assert.Equal(30, result.Simulations.Last().PlayerCount);
        Assert.All(result.Simulations, s => Assert.True(s.IsValid));
    }

    [Fact]
    public async Task SixPlayers_MathMatchesExpectedBreakdown()
    {
        var result = await Simulate(20m, "2 + ([roundPlayers] - 6) * 0.5", "[roundPlayers] * 1");
        var six = result.Simulations.Single(s => s.PlayerCount == 6);

        Assert.Equal(120m, six.TotalPot);            // 6 x $20
        Assert.Equal(2m, six.CalculatedSkinValue);
        Assert.Equal(36m, six.TotalPotentialSkins);  // 18 holes x $2
        Assert.Equal(6m, six.CalculatedCthPayout);
        Assert.Equal(78m, six.RemainingForWinner);   // 120 - 36 - 6
    }

    [Fact]
    public async Task ZeroBuyIn_IsInvalid()
    {
        var result = await Simulate(0m, "1", "1");
        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.Contains("Buy-in"));
        Assert.Empty(result.Simulations);
    }

    [Theory]
    [InlineData("", "5", "Skin value formula cannot be empty.")]
    [InlineData("   ", "5", "Skin value formula cannot be empty.")]
    [InlineData("1", "", "Closest to the Hole (CTH) payout formula cannot be empty.")]
    public async Task EmptyFormulas_AreRejected(string skin, string cth, string expectedError)
    {
        var result = await Simulate(10m, skin, cth);
        Assert.False(result.IsValid);
        Assert.Contains(expectedError, result.Errors);
    }

    [Fact]
    public async Task UnparseableFormula_IsInvalidForEveryPlayerCount()
    {
        var result = await Simulate(10m, "2 + * [roundPlayers]", "1");
        Assert.False(result.IsValid);
        Assert.Equal(25, result.Simulations.Count);
        Assert.All(result.Simulations, s => Assert.False(s.IsValid));
    }

    [Fact]
    public async Task NegativeSkinValue_IsInvalid()
    {
        var result = await Simulate(10m, "1 - [roundPlayers]", "1");
        Assert.False(result.IsValid);
        Assert.Contains(result.Errors, e => e.Contains("negative"));
    }

    [Fact]
    public async Task SkinsAndCthThatConsumeWholePot_AreInvalid()
    {
        // 6 players x $1 = $6 pot, but 18 skins x $1 = $18 > pot.
        var result = await Simulate(1m, "1", "1");
        Assert.False(result.IsValid);
        var six = result.Simulations.Single(s => s.PlayerCount == 6);
        Assert.False(six.IsValid);
        Assert.True(six.RemainingForWinner <= 0);
    }

    [Fact]
    public async Task ValidateConfigurationAsync_MirrorsSimulation()
    {
        var (isValid, errors) = await FinancialValidationService.ValidateConfigurationAsync(
            20m, "2", "[roundPlayers]", NullLogger.Instance);
        Assert.True(isValid);
        Assert.Empty(errors);
    }
}
