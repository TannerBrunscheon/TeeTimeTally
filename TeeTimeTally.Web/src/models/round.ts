import type { components } from './generated/api-schema';

type Schemas = components['schemas'];

export type OpenRound = Schemas['GetAllOpenRoundsResponse'];
export type TeamDefinitionRequest = Required<Schemas['TeamDefinitionRequest']>;
export type StartRoundRequest = Omit<Schemas['StartRoundRequest'], 'groupId' | 'teams'> & {
  teams: TeamDefinitionRequest[];
};
export type GolferParticipantResponse = Schemas['GolferParticipantResponse'];
export type RoundTeamResponse = Schemas['RoundTeamResponse'];
export type StartRoundResponse = Schemas['StartRoundResponse'];
export type TeamInRoundResponse = Schemas['TeamInRoundResponse'];
export type ScoreDetailResponse = Schemas['ScoreDetailResponse'];
export type RoundFinancialsResponse = Schemas['RoundFinancialsResponse'];
export type PlayerPayoutBreakdown = Schemas['PlayerPayoutBreakdown'];
export type PlayerPayoutSummaryResponse = Schemas['PlayerPayoutSummaryResponse'];
export type GetRoundByIdResponse = Schemas['GetRoundByIdResponse'];
export type TeamHoleScoreRequest = Schemas['TeamHoleScoreRequest'];
export type SubmitScoresRequest = Omit<Schemas['SubmitScoresRequest'], 'roundId'>;
export type SubmitScoresResponse = Schemas['SubmitScoresResponse'];
export type CompleteRoundRequest = Schemas['CompleteRoundRequest'];
export type SkinPayoutDetailResponse = Schemas['SkinPayoutDetailResponse'];
export type CthPayoutDetailResponse = Schemas['CthPayoutDetailResponse'];
export type OverallWinnerPayoutResponse = Schemas['OverallWinnerPayoutResponse'];
export type CompleteRoundResponse = Schemas['CompleteRoundResponse'];
export type RoundHistoryItem = Required<Schemas['RoundHistoryItem']>;
export type GetGroupRoundHistoryResponse = {
  rounds: RoundHistoryItem[];
};
