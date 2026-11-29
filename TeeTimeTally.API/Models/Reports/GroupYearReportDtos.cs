namespace TeeTimeTally.API.Models.Reports;

public record PlayerYearStatsDto(
    Guid GolferId,
    string FullName,
    int TimesPlayed,
    decimal SkinsWinnings,
    decimal TotalWinnings,
    decimal? AvgVsParPerRound,
    decimal? MedianVsParPerRound,
    int ClosestToHoleCount,
    int Wins
);

public record GroupYearSummaryDto(
    Guid GroupId,
    int RoundsCount,
    decimal? AvgGroupVsPar,
    decimal? MedianGroupVsPar,
    decimal TotalPotSum,
    decimal MaxPot,
    int TotalMemberRounds
);

public record TeamYearStatsDto(
    Guid TeamId,
    string TeamName,
    decimal? AvgScorePerRound,
    List<TeamMemberDto> Members,
    int RoundsPlayedTogether
);

public record TeamMemberDto(
    Guid GolferId,
    string FullName
);

public record MostPlayedTeamDto(
    List<TeamMemberDto> Members,
    int Count
);

/// <summary>The lowest single-round team score of the year (ties are all returned), with partner(s).</summary>
public record BestSingleRoundDto(
    Guid RoundId,
    DateTime RoundDate,
    string CourseName,
    int Score,
    List<TeamMemberDto> Players
);

public record GroupYearEndReportDto(
    Guid GroupId,
    int Year,
    List<PlayerYearStatsDto> Players,
    PlayerYearStatsDto? BestPlayerByAvgVsPar,
    PlayerYearStatsDto? BestPlayerByMedian,
    PlayerYearStatsDto? BestPlayerByCth,
    TeamYearStatsDto? BestTeamByAvg,
    List<TeamYearStatsDto>? BestTeamsByAvg,
    List<BestSingleRoundDto> BestScores,
    List<MostPlayedTeamDto>? MostPlayedTeams,
    GroupYearSummaryDto GroupSummary
);
