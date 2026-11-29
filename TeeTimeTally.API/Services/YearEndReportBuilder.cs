using System.Security.Cryptography;
using System.Text;
using TeeTimeTally.API.Models.Reports;

namespace TeeTimeTally.API.Services;

// Plain data rows fetched by ReportService (one strongly typed query each).
public record ReportRoundRow(Guid RoundId, DateTime RoundDate, string CourseName, decimal TotalPot, Guid? CthWinnerGolferId);
public record ReportParticipantRow(Guid RoundId, Guid RoundTeamId, Guid GolferId, string FullName, bool IsOverallWinner);
public record ReportTeamScoreRow(Guid RoundId, Guid RoundTeamId, int TotalScore);
public record ReportPayoutRow(Guid GolferId, decimal TotalWinnings, decimal SkinsWinnings);

/// <summary>
/// Pure, database-free computation of the year-end report from already-fetched rows.
/// A "score" is a team's total strokes for a round (lower is better); every member of a team
/// shares that score. Kept free of I/O so it can be unit tested.
/// </summary>
public static class YearEndReportBuilder
{
    /// <summary>Minimum rounds a player/team needs to qualify for "best average/median" awards.</summary>
    public const int MinRoundsForEligibility = 3;

    private sealed record TeamRound(
        Guid RoundId,
        Guid RoundTeamId,
        int Score,
        string CompositionKey,
        List<TeamMemberDto> Members);

    public static GroupYearEndReportDto Build(
        Guid groupId,
        int year,
        IReadOnlyList<ReportRoundRow> rounds,
        IReadOnlyList<ReportParticipantRow> participants,
        IReadOnlyList<ReportTeamScoreRow> teamScores,
        IReadOnlyList<ReportPayoutRow> payouts)
    {
        if (rounds.Count == 0)
        {
            return new GroupYearEndReportDto(
                groupId, year, new List<PlayerYearStatsDto>(), null, null, null, null, null,
                new List<BestSingleRoundDto>(), null,
                new GroupYearSummaryDto(groupId, 0, null, null, 0m, 0m, 0));
        }

        var roundsById = rounds.ToDictionary(r => r.RoundId);
        var teamRounds = BuildTeamRounds(participants, teamScores);

        var players = BuildPlayers(rounds, participants, teamRounds, payouts);
        var playersById = players.ToDictionary(p => p.GolferId);

        var bestByAvg = PickBestPlayer(players, p => p.AvgVsParPerRound);
        var bestByMedian = PickBestPlayer(players, p => p.MedianVsParPerRound);
        var bestByCth = players
            .Where(p => p.ClosestToHoleCount > 0)
            .OrderByDescending(p => p.ClosestToHoleCount)
            .ThenBy(p => p.FullName, StringComparer.OrdinalIgnoreCase)
            .FirstOrDefault();

        // Team stats by composition (same set of golfers across rounds == one team).
        var compositions = teamRounds
            .GroupBy(t => t.CompositionKey)
            .Select(g => new
            {
                Key = g.Key,
                Members = g.First().Members,
                RoundsCount = g.Count(),
                Avg = Round2((decimal)g.Average(t => t.Score)),
            })
            .ToList();

        List<TeamYearStatsDto>? bestTeamsByAvg = null;
        var avgCandidates = compositions.Where(c => c.RoundsCount >= MinRoundsForEligibility).ToList();
        if (avgCandidates.Count > 0)
        {
            var minAvg = avgCandidates.Min(c => c.Avg);
            bestTeamsByAvg = avgCandidates
                .Where(c => c.Avg == minAvg)
                .Select(c => ToTeamDto(c.Key, c.Members, c.Avg, c.RoundsCount))
                .ToList();
        }

        List<MostPlayedTeamDto>? mostPlayed = null;
        if (compositions.Count > 0)
        {
            var top = compositions.Max(c => c.RoundsCount);
            mostPlayed = compositions
                .Where(c => c.RoundsCount == top)
                .Select(c => new MostPlayedTeamDto(c.Members, c.RoundsCount))
                .ToList();
        }

        var bestScores = BuildBestScores(teamRounds, roundsById);

        var teamScoreValues = teamRounds.Select(t => (double)t.Score).ToList();
        var summary = new GroupYearSummaryDto(
            groupId,
            rounds.Count,
            teamScoreValues.Count > 0 ? Round2((decimal)teamScoreValues.Average()) : null,
            teamScoreValues.Count > 0 ? Round2((decimal)Median(teamScoreValues)) : null,
            Round2(rounds.Sum(r => r.TotalPot)),
            Round2(rounds.Max(r => r.TotalPot)),
            players.Sum(p => p.TimesPlayed));

        return new GroupYearEndReportDto(
            groupId, year,
            players.OrderByDescending(p => p.TimesPlayed).ThenBy(p => p.FullName, StringComparer.OrdinalIgnoreCase).ToList(),
            bestByAvg, bestByMedian, bestByCth,
            bestTeamsByAvg?.FirstOrDefault(), bestTeamsByAvg,
            bestScores, mostPlayed, summary);
    }

    private static List<TeamRound> BuildTeamRounds(
        IReadOnlyList<ReportParticipantRow> participants,
        IReadOnlyList<ReportTeamScoreRow> teamScores)
    {
        var membersByTeam = participants
            .GroupBy(p => (p.RoundId, p.RoundTeamId))
            .ToDictionary(
                g => g.Key,
                g => g.GroupBy(p => p.GolferId)
                      .Select(x => new TeamMemberDto(x.Key, x.First().FullName))
                      .OrderBy(m => m.FullName, StringComparer.OrdinalIgnoreCase)
                      .ThenBy(m => m.GolferId)
                      .ToList());

        var result = new List<TeamRound>();
        foreach (var s in teamScores)
        {
            if (!membersByTeam.TryGetValue((s.RoundId, s.RoundTeamId), out var members) || members.Count == 0)
            {
                continue;
            }

            // Canonical composition key: distinct golfer ids, sorted (BUG-3: each id appears exactly once).
            var key = string.Join(',', members.Select(m => m.GolferId).OrderBy(id => id));
            result.Add(new TeamRound(s.RoundId, s.RoundTeamId, s.TotalScore, key, members));
        }
        return result;
    }

    private static List<PlayerYearStatsDto> BuildPlayers(
        IReadOnlyList<ReportRoundRow> rounds,
        IReadOnlyList<ReportParticipantRow> participants,
        List<TeamRound> teamRounds,
        IReadOnlyList<ReportPayoutRow> payouts)
    {
        var payoutsByGolfer = payouts.ToDictionary(p => p.GolferId);
        var cthByGolfer = rounds
            .Where(r => r.CthWinnerGolferId.HasValue)
            .GroupBy(r => r.CthWinnerGolferId!.Value)
            .ToDictionary(g => g.Key, g => g.Count());
        var teamScoreByTeam = teamRounds.ToDictionary(t => (t.RoundId, t.RoundTeamId), t => t.Score);

        var list = new List<PlayerYearStatsDto>();
        foreach (var g in participants.GroupBy(p => p.GolferId))
        {
            var rows = g.ToList();
            var timesPlayed = rows.Select(r => r.RoundId).Distinct().Count();
            var wins = rows.Where(r => r.IsOverallWinner).Select(r => r.RoundId).Distinct().Count();

            // One score per round this golfer's team actually scored.
            var scores = rows
                .GroupBy(r => r.RoundId)
                .Select(rg => rg.Select(r => r.RoundTeamId).Distinct()
                    .Where(t => teamScoreByTeam.ContainsKey((rg.Key, t)))
                    .Select(t => (double)teamScoreByTeam[(rg.Key, t)])
                    .ToList())
                .Where(s => s.Count > 0)
                .Select(s => s[0])
                .ToList();

            payoutsByGolfer.TryGetValue(g.Key, out var payout);
            cthByGolfer.TryGetValue(g.Key, out var cth);

            list.Add(new PlayerYearStatsDto(
                g.Key,
                rows[0].FullName,
                timesPlayed,
                Round2(payout?.SkinsWinnings ?? 0m),
                Round2(payout?.TotalWinnings ?? 0m),
                scores.Count > 0 ? Round2((decimal)scores.Average()) : null,
                scores.Count > 0 ? Round2((decimal)Median(scores)) : null,
                cth,
                wins));
        }
        return list;
    }

    private static PlayerYearStatsDto? PickBestPlayer(
        List<PlayerYearStatsDto> players, Func<PlayerYearStatsDto, decimal?> metric) =>
        players
            .Where(p => p.TimesPlayed >= MinRoundsForEligibility && metric(p).HasValue)
            .OrderBy(p => metric(p)!.Value)
            .ThenBy(p => p.FullName, StringComparer.OrdinalIgnoreCase)
            .FirstOrDefault();

    private static List<BestSingleRoundDto> BuildBestScores(
        List<TeamRound> teamRounds, Dictionary<Guid, ReportRoundRow> roundsById)
    {
        if (teamRounds.Count == 0) return new List<BestSingleRoundDto>();
        var best = teamRounds.Min(t => t.Score);
        return teamRounds
            .Where(t => t.Score == best && roundsById.ContainsKey(t.RoundId))
            .Select(t =>
            {
                var r = roundsById[t.RoundId];
                return new BestSingleRoundDto(r.RoundId, r.RoundDate, r.CourseName, t.Score, t.Members);
            })
            .OrderBy(b => b.RoundDate)
            .ThenBy(b => b.RoundId)
            .ToList();
    }

    private static TeamYearStatsDto ToTeamDto(string key, List<TeamMemberDto> members, decimal avg, int rounds) =>
        new(GuidFromString(key), string.Join(", ", members.Select(m => m.FullName)), avg, members, rounds);

    // Stable Guid for a composition key (so the same pairing keeps the same TeamId across requests).
    private static Guid GuidFromString(string s) => new(MD5.HashData(Encoding.UTF8.GetBytes(s)));

    private static decimal Round2(decimal v) => Math.Round(v, 2, MidpointRounding.AwayFromZero);

    private static double Median(List<double> values)
    {
        var sorted = values.OrderBy(v => v).ToList();
        var mid = sorted.Count / 2;
        return sorted.Count % 2 == 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2.0;
    }
}
