using Dapper;
using Npgsql;
using TeeTimeTally.API.Models.Reports;

namespace TeeTimeTally.API.Services;

/// <summary>
/// Loads the finalized rounds for a group/year with a handful of strongly typed queries and hands the
/// rows to <see cref="YearEndReportBuilder"/>, which does all of the math.
/// </summary>
public class ReportService(NpgsqlDataSource dataSource)
{
    public async Task<GroupYearEndReportDto> GetGroupYearEndReportAsync(Guid groupId, int year, CancellationToken ct = default)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);

        const string roundsSql = @"
            SELECT r.id AS RoundId,
                   r.round_date::timestamp AS RoundDate,
                   c.name AS CourseName,
                   COALESCE(r.total_pot, 0) AS TotalPot,
                   r.cth_winner_golfer_id AS CthWinnerGolferId
            FROM rounds r
            JOIN courses c ON c.id = r.course_id
            WHERE r.group_id = @GroupId
              AND r.status = 'Finalized'::round_status_enum
              AND r.is_deleted = FALSE
              AND date_part('year', r.round_date) = @Year
            ORDER BY r.round_date, r.id;";
        var rounds = (await connection.QueryAsync<ReportRoundRow>(
            new CommandDefinition(roundsSql, new { GroupId = groupId, Year = year }, cancellationToken: ct))).ToList();

        if (rounds.Count == 0)
        {
            return YearEndReportBuilder.Build(groupId, year, rounds, [], [], []);
        }

        var roundIds = rounds.Select(r => r.RoundId).ToArray();

        const string participantsSql = @"
            SELECT rp.round_id AS RoundId,
                   rp.round_team_id AS RoundTeamId,
                   rp.golfer_id AS GolferId,
                   g.full_name AS FullName,
                   COALESCE(rt.is_overall_winner, FALSE) AS IsOverallWinner
            FROM round_participants rp
            JOIN golfers g ON g.id = rp.golfer_id
            JOIN round_teams rt ON rt.id = rp.round_team_id
            WHERE rp.round_id = ANY(@RoundIds);";
        var participants = (await connection.QueryAsync<ReportParticipantRow>(
            new CommandDefinition(participantsSql, new { RoundIds = roundIds }, cancellationToken: ct))).ToList();

        const string teamScoresSql = @"
            SELECT round_id AS RoundId,
                   round_team_id AS RoundTeamId,
                   SUM(score)::int AS TotalScore
            FROM round_scores
            WHERE round_id = ANY(@RoundIds)
            GROUP BY round_id, round_team_id;";
        var teamScores = (await connection.QueryAsync<ReportTeamScoreRow>(
            new CommandDefinition(teamScoresSql, new { RoundIds = roundIds }, cancellationToken: ct))).ToList();

        // Per-player payouts from round_payout_summary (breakdown holds SkinsWinnings per player; summing
        // round_scores.skin_value_won would double count team skins).
        // Note: 3-player team skin splits produce 28-digit repeating decimals in breakdown JSON;
        // ROUND(..., 2)::numeric(12,2) ensures Postgres scales to 2 decimal places before Npgsql converts to .NET decimal.
        const string payoutsSql = @"
            SELECT golfer_id AS GolferId,
                   ROUND(COALESCE(SUM(total_winnings), 0), 2)::numeric(12, 2) AS TotalWinnings,
                   ROUND(COALESCE(SUM((breakdown::jsonb ->> 'SkinsWinnings')::numeric), 0), 2)::numeric(12, 2) AS SkinsWinnings
            FROM round_payout_summary
            WHERE round_id = ANY(@RoundIds)
            GROUP BY golfer_id;";
        var payouts = (await connection.QueryAsync<ReportPayoutRow>(
            new CommandDefinition(payoutsSql, new { RoundIds = roundIds }, cancellationToken: ct))).ToList();

        return YearEndReportBuilder.Build(groupId, year, rounds, participants, teamScores, payouts);
    }

    public async Task<List<int>> GetGroupReportYearsAsync(Guid groupId, CancellationToken ct = default)
    {
        await using var connection = await dataSource.OpenConnectionAsync(ct);
        const string sql = @"
            SELECT DISTINCT date_part('year', round_date)::int AS Year
            FROM rounds
            WHERE group_id = @GroupId AND status = 'Finalized'::round_status_enum AND is_deleted = FALSE
            ORDER BY Year DESC;";
        return (await connection.QueryAsync<int>(new CommandDefinition(sql, new { GroupId = groupId }, cancellationToken: ct))).ToList();
    }
}
