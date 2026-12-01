using TeeTimeTally.API.Services;

namespace TeeTimeTally.Tests;

public class RoundPayoutCalculatorTests
{
    [Fact]
    public void Calculate_TwoPersonTeams_CarryoverSkinsAndClosingRollover_BalancesPot()
    {
        var teamA = Guid.NewGuid();
        var teamB = Guid.NewGuid();
        var teamC = Guid.NewGuid();

        var a1 = Guid.NewGuid();
        var a2 = Guid.NewGuid();
        var b1 = Guid.NewGuid();
        var b2 = Guid.NewGuid();
        var c1 = Guid.NewGuid();
        var c2 = Guid.NewGuid();

        var teams = new List<PayoutTeamInput>
        {
            new(teamA, "Team A"),
            new(teamB, "Team B"),
            new(teamC, "Team C")
        };

        var participants = new List<PayoutParticipantInput>
        {
            new(a1, "Alice", teamA), new(a2, "Alex", teamA),
            new(b1, "Bob", teamB), new(b2, "Ben", teamB),
            new(c1, "Cara", teamC), new(c2, "Cole", teamC)
        };

        // Hole 1: tie (carryover); Hole 2: Team B wins $3.00 skin; Holes 3..18: all tie ($24.00 rollover)
        var scores = new List<PayoutScoreInput>();
        for (short hole = 1; hole <= 18; hole++)
        {
            if (hole == 2)
            {
                scores.Add(new(teamA, hole, 4));
                scores.Add(new(teamB, hole, 3));
                scores.Add(new(teamC, hole, 4));
            }
            else
            {
                scores.Add(new(teamA, hole, 4));
                scores.Add(new(teamB, hole, 4));
                scores.Add(new(teamC, hole, 4));
            }
        }

        // 6 players * $15 = $90 pot; $1.50/hole; $10 CTH to Alice (only Alice gets CTH)
        var result = RoundPayoutCalculator.Calculate(
            totalPot: 90m,
            calculatedSkinValuePerHole: 1.50m,
            calculatedCthPayout: 10m,
            cthWinnerGolferId: a1,
            teams: teams,
            participants: participants,
            scores: scores,
            overallWinnerTeamIds: [teamA]);

        Assert.Single(result.SkinPayouts);
        Assert.Equal(2, result.SkinPayouts[0].HoleNumber);
        Assert.True(result.SkinPayouts[0].IsCarryOverWin);
        Assert.Equal(3.00m, result.TotalSkinsPaidOut);
        Assert.Equal(24.00m, result.FinalSkinRolloverAmount);

        Assert.NotNull(result.CthPayout);
        Assert.Equal(a1, result.CthPayout!.WinningGolferId);
        Assert.Equal(10.00m, result.ActualCthPaidOut);

        // Overall pool = 90 - 3 - 24 - 10 = $53.00 to Team A ($26.50 each)
        Assert.Equal(53.00m, result.TotalOverallWinnerPayoutPaid);
        Assert.Equal(0m, result.RoundingRemainder);
        Assert.Equal(36.50m, result.PerPlayerTotalWinnings[a1]); // 10 CTH + 26.50 overall
        Assert.Equal(26.50m, result.PerPlayerTotalWinnings[a2]); // 26.50 overall only
        Assert.Equal(1.50m, result.PerPlayerTotalWinnings[b1]);  // 3.00 / 2 skin
        Assert.Equal(1.50m, result.PerPlayerTotalWinnings[b2]);
        Assert.Equal(0m, result.PerPlayerTotalWinnings[c1]);
    }

    [Fact]
    public void Calculate_ThreePersonTeam_FloorsRepeatingDecimalsAndRollsLeftoverToPot()
    {
        var teamA = Guid.NewGuid();
        var teamB = Guid.NewGuid();
        var a1 = Guid.NewGuid();
        var a2 = Guid.NewGuid();
        var a3 = Guid.NewGuid();
        var b1 = Guid.NewGuid();
        var b2 = Guid.NewGuid();
        var b3 = Guid.NewGuid();

        var teams = new List<PayoutTeamInput> { new(teamA, "Team A"), new(teamB, "Team B") };
        var participants = new List<PayoutParticipantInput>
        {
            new(a1, "A1", teamA), new(a2, "A2", teamA), new(a3, "A3", teamA),
            new(b1, "B1", teamB), new(b2, "B2", teamB), new(b3, "B3", teamB)
        };

        var scores = new List<PayoutScoreInput>();
        for (short hole = 1; hole <= 18; hole++)
        {
            scores.Add(new(teamA, hole, hole == 1 ? (short)3 : (short)4));
            scores.Add(new(teamB, hole, 4));
        }

        // Skin on hole 1 = $5.00 -> floor($5.00 / 3) = $1.66 * 3 = $4.98 ($0.02 leftover)
        // Overall pool = $100 - $5 - $85 (17*5 closing rollover) = $10 -> floor($10 / 3) = $3.33 * 3 = $9.99 ($0.01 leftover)
        // Pure closing rollover = $85.00; unsplit rounding remainder = $0.03; exact cash balance = $100.00
        var result = RoundPayoutCalculator.Calculate(
            totalPot: 100m,
            calculatedSkinValuePerHole: 5.00m,
            calculatedCthPayout: 0m,
            cthWinnerGolferId: a1,
            teams: teams,
            participants: participants,
            scores: scores,
            overallWinnerTeamIds: [teamA]);

        Assert.Null(result.CthPayout);
        Assert.Equal(0m, result.ActualCthPaidOut);

        var breakdown = result.PerPlayerBreakdowns[a1];
        Assert.Equal(1.66m, breakdown.SkinsWinnings);
        Assert.Equal(3.33m, breakdown.OverallWinnings);
        Assert.Equal(4.99m, result.PerPlayerTotalWinnings[a1]);
        Assert.Equal(4.98m, result.TotalSkinsPaidOut);
        Assert.Equal(9.99m, result.TotalOverallWinnerPayoutPaid);
        Assert.Equal(85.00m, result.FinalSkinRolloverAmount);
        Assert.Equal(0.03m, result.RoundingRemainder);

        decimal poolSum = result.TotalSkinsPaidOut + result.ActualCthPaidOut + result.TotalOverallWinnerPayoutPaid + result.FinalSkinRolloverAmount + result.RoundingRemainder;
        decimal playerSum = result.PerPlayerTotalWinnings.Values.Sum() + result.FinalSkinRolloverAmount + result.RoundingRemainder;
        Assert.Equal(100.00m, poolSum);
        Assert.Equal(100.00m, playerSum);
    }

    [Fact]
    public void Calculate_ThirtyPlayers_TenThreePersonTeams_CalculatesAllParticipants()
    {
        var teams = Enumerable.Range(1, 10)
            .Select(i => new PayoutTeamInput(Guid.NewGuid(), $"Team {i}"))
            .ToList();

        var participants = teams
            .SelectMany(t => Enumerable.Range(1, 3).Select(j => new PayoutParticipantInput(Guid.NewGuid(), $"{t.TeamNameOrNumber}-P{j}", t.Id)))
            .ToList();

        var scores = new List<PayoutScoreInput>();
        for (short hole = 1; hole <= 18; hole++)
        {
            for (int t = 0; t < teams.Count; t++)
            {
                scores.Add(new(teams[t].Id, hole, t == 0 ? (short)3 : (short)4));
            }
        }

        var result = RoundPayoutCalculator.Calculate(
            totalPot: 450m,
            calculatedSkinValuePerHole: 5m,
            calculatedCthPayout: 15m,
            cthWinnerGolferId: participants[0].GolferId,
            teams: teams,
            participants: participants,
            scores: scores,
            overallWinnerTeamIds: [teams[0].Id]);

        Assert.Equal(30, result.PerPlayerBreakdowns.Count);
        Assert.Equal(90m, result.TotalSkinsPaidOut);
        Assert.Equal(0m, result.FinalSkinRolloverAmount);
        Assert.Equal(15m, result.ActualCthPaidOut);
        Assert.Equal(345m, result.TotalOverallWinnerPayoutPaid);
    }

    [Fact]
    public void Calculate_ThreePersonTeam_MultipleSkins_AvoidsPerHoleRoundingDrift()
    {
        var teamA = Guid.NewGuid();
        var teamB = Guid.NewGuid();
        var a1 = Guid.NewGuid();
        var a2 = Guid.NewGuid();
        var a3 = Guid.NewGuid();
        var b1 = Guid.NewGuid();
        var b2 = Guid.NewGuid();
        var b3 = Guid.NewGuid();

        var teams = new List<PayoutTeamInput> { new(teamA, "Team A"), new(teamB, "Team B") };
        var participants = new List<PayoutParticipantInput>
        {
            new(a1, "A1", teamA), new(a2, "A2", teamA), new(a3, "A3", teamA),
            new(b1, "B1", teamB), new(b2, "B2", teamB), new(b3, "B3", teamB)
        };

        // Team A wins 3 separate $5.00 skins ($15.00 total -> exact $5.00/player across 3 members)
        var scores = new List<PayoutScoreInput>();
        for (short hole = 1; hole <= 18; hole++)
        {
            scores.Add(new(teamA, hole, hole <= 3 ? (short)3 : (short)4));
            scores.Add(new(teamB, hole, 4));
        }

        var result = RoundPayoutCalculator.Calculate(
            totalPot: 120m,
            calculatedSkinValuePerHole: 5.00m,
            calculatedCthPayout: 0m,
            cthWinnerGolferId: a1,
            teams: teams,
            participants: participants,
            scores: scores,
            overallWinnerTeamIds: [teamA]);

        Assert.Equal(15.00m, result.TotalSkinsPaidOut);
        Assert.Equal(0m, result.RoundingRemainder);
        Assert.Equal(5.00m, result.PerPlayerBreakdowns[a1].SkinsWinnings);
        Assert.Equal(5.00m, result.PerPlayerBreakdowns[a2].SkinsWinnings);
        Assert.Equal(5.00m, result.PerPlayerBreakdowns[a3].SkinsWinnings);
    }

    [Fact]
    public void Calculate_TiedOverallWinners_SplitsPoolAcrossWinningTeams()
    {
        var teamA = Guid.NewGuid();
        var teamB = Guid.NewGuid();
        var teamC = Guid.NewGuid();
        var a1 = Guid.NewGuid();
        var a2 = Guid.NewGuid();
        var b1 = Guid.NewGuid();
        var b2 = Guid.NewGuid();
        var c1 = Guid.NewGuid();
        var c2 = Guid.NewGuid();

        var teams = new List<PayoutTeamInput>
        {
            new(teamA, "Team A"),
            new(teamB, "Team B"),
            new(teamC, "Team C")
        };
        var participants = new List<PayoutParticipantInput>
        {
            new(a1, "A1", teamA), new(a2, "A2", teamA),
            new(b1, "B1", teamB), new(b2, "B2", teamB),
            new(c1, "C1", teamC), new(c2, "C2", teamC)
        };

        // All holes tied -> $27.00 rollover; overall pool = $90 - $27 - $10 = $53 split across Team A and Team B ($26.50 each)
        var scores = new List<PayoutScoreInput>();
        for (short hole = 1; hole <= 18; hole++)
        {
            scores.Add(new(teamA, hole, 4));
            scores.Add(new(teamB, hole, 4));
            scores.Add(new(teamC, hole, 5));
        }

        var result = RoundPayoutCalculator.Calculate(
            totalPot: 90m,
            calculatedSkinValuePerHole: 1.50m,
            calculatedCthPayout: 10m,
            cthWinnerGolferId: c1,
            teams: teams,
            participants: participants,
            scores: scores,
            overallWinnerTeamIds: [teamA, teamB]);

        Assert.Equal(2, result.OverallWinnerPayouts.Count);
        Assert.All(result.OverallWinnerPayouts, p => Assert.Equal(26.50m, p.Amount));
        Assert.Equal(53.00m, result.TotalOverallWinnerPayoutPaid);
        Assert.Equal(13.25m, result.PerPlayerBreakdowns[a1].OverallWinnings);
        Assert.Equal(13.25m, result.PerPlayerBreakdowns[b1].OverallWinnings);
        Assert.Equal(10.00m, result.PerPlayerBreakdowns[c1].CthWinnings);
        Assert.Equal(0m, result.PerPlayerBreakdowns[c1].OverallWinnings);
    }
}
