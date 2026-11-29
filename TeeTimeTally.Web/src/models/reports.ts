export interface PlayerYearStats {
  golferId: string;
  fullName: string;
  timesPlayed: number;
  skinsWinnings: number;
  totalWinnings: number;
  closestToHoleCount?: number;
  avgVsParPerRound?: number | null;
  medianVsParPerRound?: number | null;
  wins?: number;
}

export interface GroupYearSummary {
  groupId: string;
  roundsCount: number;
  avgGroupVsPar?: number | null;
  medianGroupVsPar?: number | null;
  totalPotSum: number;
  maxPot: number;
  totalMemberRounds?: number;
}

export interface TeamYearStats {
  teamId: string;
  teamName: string;
  avgScorePerRound?: number | null;
  members?: TeamMember[];
  roundsPlayedTogether?: number;
}

export interface TeamMember {
  golferId: string;
  fullName: string;
}

export interface BestSingleRound {
  roundId: string;
  roundDate: string;
  courseName: string;
  score: number;
  players: TeamMember[];
}

export interface MostPlayedTeam {
  members: TeamMember[];
  count: number;
}

export interface GroupYearEndReportResponse {
  groupId: string;
  year: number;
  players: PlayerYearStats[];
  bestPlayerByAvgVsPar?: PlayerYearStats;
  bestPlayerByMedian?: PlayerYearStats;
  bestPlayerByCth?: PlayerYearStats;
  bestTeamByAvg?: TeamYearStats;
  bestTeamsByAvg?: TeamYearStats[];
  bestScores: BestSingleRound[];
  mostPlayedTeams?: MostPlayedTeam[];
  groupSummary: GroupYearSummary;
}