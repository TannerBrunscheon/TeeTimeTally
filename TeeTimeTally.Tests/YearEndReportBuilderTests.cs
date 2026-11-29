using TeeTimeTally.API.Services;

namespace TeeTimeTally.Tests;

public class YearEndReportBuilderTests
{
    private static readonly Guid GroupId = Guid.NewGuid();
    private static readonly Guid Alice = Guid.NewGuid();
    private static readonly Guid Bob = Guid.NewGuid();
    private static readonly Guid Cara = Guid.NewGuid();
    private static readonly Guid Dan = Guid.NewGuid();

    private static readonly Dictionary<Guid, string> Names = new()
    {
        [Alice] = "Alice", [Bob] = "Bob", [Cara] = "Cara", [Dan] = "Dan",
    };

    /// <summary>Fluent fixture: add rounds with teams (golfers + team score) and build the report.</summary>
    private sealed class Fixture
    {
        public List<ReportRoundRow> Rounds { get; } = [];
        public List<ReportParticipantRow> Participants { get; } = [];
        public List<ReportTeamScoreRow> Scores { get; } = [];
        public List<ReportPayoutRow> Payouts { get; } = [];

        public Guid AddRound(DateTime date, string course, decimal pot, Guid? cthWinner,
            params (Guid[] Golfers, int Score, bool Winner)[] teams)
        {
            var roundId = Guid.NewGuid();
            Rounds.Add(new ReportRoundRow(roundId, date, course, pot, cthWinner));
            foreach (var (golfers, score, winner) in teams)
            {
                var teamId = Guid.NewGuid();
                foreach (var g in golfers)
                {
                    Participants.Add(new ReportParticipantRow(roundId, teamId, g, Names[g], winner));
                }
                Scores.Add(new ReportTeamScoreRow(roundId, teamId, score));
            }
            return roundId;
        }

        public API.Models.Reports.GroupYearEndReportDto Build() =>
            YearEndReportBuilder.Build(GroupId, 2025, Rounds, Participants, Scores, Payouts);
    }

    [Fact]
    public void NoRounds_ReturnsEmptyReport()
    {
        var report = new Fixture().Build();

        Assert.Empty(report.Players);
        Assert.Empty(report.BestScores);
        Assert.Null(report.BestTeamByAvg);
        Assert.Null(report.MostPlayedTeams);
        Assert.Equal(0, report.GroupSummary.RoundsCount);
        Assert.Equal(0m, report.GroupSummary.TotalPotSum);
    }

    [Fact]
    public void BestScore_ReturnsLowestTeamScoreWithPartnerAndRound()
    {
        var f = new Fixture();
        f.AddRound(new DateTime(2025, 5, 1), "Pebble", 100m, null,
            (new[] { Alice, Bob }, 70, false), (new[] { Cara, Dan }, 66, true));
        var best = f.AddRound(new DateTime(2025, 6, 1), "Augusta", 100m, null,
            (new[] { Alice, Cara }, 61, true), (new[] { Bob, Dan }, 75, false));

        var report = f.Build();

        var b = Assert.Single(report.BestScores);
        Assert.Equal(61, b.Score);
        Assert.Equal(best, b.RoundId);
        Assert.Equal("Augusta", b.CourseName);
        Assert.Equal(new DateTime(2025, 6, 1), b.RoundDate);
        Assert.Equal(["Alice", "Cara"], b.Players.Select(p => p.FullName).ToArray());
    }

    [Fact]
    public void BestScore_TiesAreAllReturnedInDateOrder()
    {
        var f = new Fixture();
        var later = f.AddRound(new DateTime(2025, 7, 1), "B", 50m, null, (new[] { Alice, Bob }, 64, true));
        var earlier = f.AddRound(new DateTime(2025, 3, 1), "A", 50m, null, (new[] { Cara, Dan }, 64, true));
        f.AddRound(new DateTime(2025, 4, 1), "C", 50m, null, (new[] { Alice, Dan }, 70, true));

        var report = f.Build();

        Assert.Equal(2, report.BestScores.Count);
        Assert.Equal([earlier, later], report.BestScores.Select(b => b.RoundId).ToArray());
    }

    [Fact]
    public void BestScore_SoloPlayerHasNoPartner()
    {
        var f = new Fixture();
        f.AddRound(new DateTime(2025, 5, 1), "Solo", 10m, null, (new[] { Alice }, 80, true));

        var b = Assert.Single(f.Build().BestScores);
        Assert.Single(b.Players);
    }

    [Fact]
    public void TeamComposition_CountsEachGolferOnce_SamePairingGroupsAcrossRounds()
    {
        // BUG-3 regression: the composition key must contain each golfer exactly once, so the same
        // pairing in different rounds is one team and members are not duplicated.
        var f = new Fixture();
        for (var i = 0; i < 3; i++)
        {
            f.AddRound(new DateTime(2025, 4 + i, 1), "Course", 40m, null,
                (new[] { Alice, Bob }, 68 + i, true), (new[] { Cara, Dan }, 72, false));
        }

        var report = f.Build();

        var best = Assert.Single(report.BestTeamsByAvg!);   // only Alice+Bob avg 69 beats Cara+Dan avg 72
        Assert.Equal(2, best.Members.Count);
        Assert.Equal(3, best.RoundsPlayedTogether);
        Assert.Equal(69m, best.AvgScorePerRound);
        Assert.Equal("Alice, Bob", best.TeamName);
    }

    [Fact]
    public void TeamId_IsStableForTheSamePairing()
    {
        Fixture Make()
        {
            var f = new Fixture();
            for (var i = 0; i < 3; i++)
                f.AddRound(new DateTime(2025, 4 + i, 1), "C", 10m, null, (new[] { Alice, Bob }, 70, true));
            return f;
        }
        Assert.Equal(Make().Build().BestTeamByAvg!.TeamId, Make().Build().BestTeamByAvg!.TeamId);
    }

    [Fact]
    public void BestAverage_RequiresMinimumRounds()
    {
        var f = new Fixture();
        // Only two rounds each: nobody (player or team) is eligible for "best average".
        for (var i = 0; i < YearEndReportBuilder.MinRoundsForEligibility - 1; i++)
            f.AddRound(new DateTime(2025, 4 + i, 1), "C", 10m, null, (new[] { Alice, Bob }, 70 + i, true));

        var report = f.Build();

        Assert.Null(report.BestPlayerByAvgVsPar);
        Assert.Null(report.BestPlayerByMedian);
        Assert.Null(report.BestTeamsByAvg);
        Assert.Single(report.BestScores); // best single round has no minimum
    }

    [Fact]
    public void PlayerAverageAndMedian_UseTeamScoresPerRound()
    {
        var f = new Fixture();
        f.AddRound(new DateTime(2025, 4, 1), "C", 10m, null, (new[] { Alice, Bob }, 70, true));
        f.AddRound(new DateTime(2025, 5, 1), "C", 10m, null, (new[] { Alice, Bob }, 72, true));
        f.AddRound(new DateTime(2025, 6, 1), "C", 10m, null, (new[] { Alice, Cara }, 80, true));
        f.AddRound(new DateTime(2025, 7, 1), "C", 10m, null, (new[] { Alice, Dan }, 90, true));

        var alice = f.Build().Players.Single(p => p.GolferId == Alice);

        Assert.Equal(4, alice.TimesPlayed);
        Assert.Equal(78m, alice.AvgVsParPerRound);      // (70+72+80+90)/4
        Assert.Equal(76m, alice.MedianVsParPerRound);   // median of 70,72,80,90 = (72+80)/2
    }

    [Fact]
    public void Wins_CthAndPayouts_AreAggregatedPerPlayer()
    {
        var f = new Fixture();
        f.AddRound(new DateTime(2025, 4, 1), "C", 100m, Bob, (new[] { Alice, Bob }, 70, true), (new[] { Cara, Dan }, 75, false));
        f.AddRound(new DateTime(2025, 5, 1), "C", 100m, Bob, (new[] { Alice, Cara }, 71, true), (new[] { Bob, Dan }, 80, false));
        f.Payouts.Add(new ReportPayoutRow(Alice, 55.555m, 12.344m));

        var report = f.Build();
        var alice = report.Players.Single(p => p.GolferId == Alice);
        var bob = report.Players.Single(p => p.GolferId == Bob);

        Assert.Equal(2, alice.Wins);
        Assert.Equal(1, bob.Wins);
        Assert.Equal(2, bob.ClosestToHoleCount);
        Assert.Equal(55.56m, alice.TotalWinnings);   // rounded to cents
        Assert.Equal(12.34m, alice.SkinsWinnings);
        Assert.Equal(Bob, report.BestPlayerByCth!.GolferId);
        Assert.Equal(0m, bob.TotalWinnings);         // no payout row -> zero
    }

    [Fact]
    public void Summary_AggregatesPotRoundsAndMemberRounds()
    {
        var f = new Fixture();
        f.AddRound(new DateTime(2025, 4, 1), "C", 120m, null, (new[] { Alice, Bob }, 70, true), (new[] { Cara, Dan }, 80, false));
        f.AddRound(new DateTime(2025, 5, 1), "C", 200m, null, (new[] { Alice, Bob }, 74, true));

        var s = f.Build().GroupSummary;

        Assert.Equal(2, s.RoundsCount);
        Assert.Equal(320m, s.TotalPotSum);
        Assert.Equal(200m, s.MaxPot);
        Assert.Equal(6, s.TotalMemberRounds);       // 4 + 2 participants
        Assert.Equal(74.67m, s.AvgGroupVsPar);      // (70+80+74)/3 team rounds
        Assert.Equal(74m, s.MedianGroupVsPar);
    }

    [Fact]
    public void MostPlayedTeams_ReturnsAllTiedCompositions()
    {
        var f = new Fixture();
        for (var i = 0; i < 2; i++)
            f.AddRound(new DateTime(2025, 4 + i, 1), "C", 10m, null,
                (new[] { Alice, Bob }, 70, true), (new[] { Cara, Dan }, 75, false));

        var played = Assert.IsType<List<API.Models.Reports.MostPlayedTeamDto>>(f.Build().MostPlayedTeams);

        Assert.Equal(2, played.Count);
        Assert.All(played, p => Assert.Equal(2, p.Count));
    }

    [Fact]
    public void Players_AreOrderedByTimesPlayedThenName()
    {
        var f = new Fixture();
        f.AddRound(new DateTime(2025, 4, 1), "C", 10m, null, (new[] { Bob, Alice }, 70, true), (new[] { Dan }, 75, false));
        f.AddRound(new DateTime(2025, 5, 1), "C", 10m, null, (new[] { Cara, Alice }, 70, true));

        var names = f.Build().Players.Select(p => p.FullName).ToArray();

        Assert.Equal(["Alice", "Bob", "Cara", "Dan"], names);
    }
}
