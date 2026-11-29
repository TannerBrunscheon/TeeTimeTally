import { apiFetch } from '@/lib/api';
import type { CreateGolferRequest, Golfer, MyGolferProfile, SearchGolfersRequest } from '@/models';

export function getMyProfile(): Promise<MyGolferProfile> {
  return apiFetch<MyGolferProfile>('/api/golfers/me');
}

export function updateMyProfile(fullName: string): Promise<MyGolferProfile> {
  return apiFetch<MyGolferProfile>('/api/golfers/me', {
    method: 'PUT',
    body: JSON.stringify({ fullName }),
  });
}

export function searchGolfers(params: SearchGolfersRequest = {}): Promise<Golfer[]> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.email) qs.set('email', params.email);
  if (params.limit !== undefined) qs.set('limit', String(params.limit));
  if (params.offset !== undefined) qs.set('offset', String(params.offset));
  const query = qs.toString();
  return apiFetch<Golfer[]>(`/api/golfers${query ? `?${query}` : ''}`);
}

export function createGolfer(payload: CreateGolferRequest): Promise<Golfer> {
  return apiFetch<Golfer>('/api/golfers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
