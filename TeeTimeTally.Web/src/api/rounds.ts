import { apiFetch } from '@/lib/api';
import type {
  CompleteRoundRequest,
  CompleteRoundResponse,
  GetGroupRoundHistoryResponse,
  GetRoundByIdResponse,
  OpenRound,
  StartRoundRequest,
  StartRoundResponse,
  SubmitScoresRequest,
  SubmitScoresResponse,
} from '@/models';

export function getOpenRounds(): Promise<OpenRound[]> {
  return apiFetch<OpenRound[]>('/api/rounds/open');
}

export function startRound(groupId: string, payload: StartRoundRequest): Promise<StartRoundResponse> {
  return apiFetch<StartRoundResponse>(`/api/groups/${groupId}/rounds`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getRoundById(roundId: string): Promise<GetRoundByIdResponse> {
  return apiFetch<GetRoundByIdResponse>(`/api/rounds/${roundId}`);
}

export function submitScores(roundId: string, payload: SubmitScoresRequest): Promise<SubmitScoresResponse> {
  return apiFetch<SubmitScoresResponse>(`/api/rounds/${roundId}/scores`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function completeRound(
  roundId: string,
  payload: Omit<CompleteRoundRequest, 'roundId'>,
): Promise<CompleteRoundResponse> {
  return apiFetch<CompleteRoundResponse>(`/api/rounds/${roundId}/complete`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getGroupRoundHistory(groupId: string): Promise<GetGroupRoundHistoryResponse> {
  return apiFetch<GetGroupRoundHistoryResponse>(`/api/groups/${groupId}/rounds/history`);
}
