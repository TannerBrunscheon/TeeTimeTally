import type { components } from './generated/api-schema';

type Schemas = components['schemas'];

export type PlayerYearStats = Schemas['PlayerYearStatsDto'];
export type GroupYearSummary = Schemas['GroupYearSummaryDto'];
export type TeamYearStats = Schemas['TeamYearStatsDto'];
export type TeamMember = Schemas['TeamMemberDto'];
export type BestSingleRound = Schemas['BestSingleRoundDto'];
export type MostPlayedTeam = Schemas['MostPlayedTeamDto'];
export type GroupYearEndReportResponse = Schemas['GroupYearEndReportDto'];
