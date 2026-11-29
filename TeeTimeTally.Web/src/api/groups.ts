import { apiFetch } from '@/lib/api';
import type {
  AddGolfersToGroupResponse,
  CreateGroupRequest,
  Group,
  GroupMember,
  GroupYearEndReportResponse,
  RemoveGolfersFromGroupResponse,
  SetGroupMemberScorerStatusResponse,
  UpdateGroupRequest,
} from '@/models';

export function getAllGroups(): Promise<Group[]> {
  return apiFetch<Group[]>('/api/groups');
}

export function getGroupById(groupId: string): Promise<Group> {
  return apiFetch<Group>(`/api/groups/${groupId}`);
}

export function createGroup(payload: CreateGroupRequest): Promise<Group> {
  return apiFetch<Group>('/api/groups', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateGroup(groupId: string, payload: UpdateGroupRequest): Promise<Group> {
  return apiFetch<Group>(`/api/groups/${groupId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteGroup(groupId: string): Promise<void> {
  return apiFetch<void>(`/api/groups/${groupId}`, { method: 'DELETE' });
}

export function getGroupMembers(groupId: string): Promise<GroupMember[]> {
  return apiFetch<GroupMember[]>(`/api/groups/${groupId}/members`);
}

export function addGolfersToGroup(groupId: string, golferIds: string[]): Promise<AddGolfersToGroupResponse> {
  return apiFetch<AddGolfersToGroupResponse>(`/api/groups/${groupId}/members`, {
    method: 'POST',
    body: JSON.stringify({ golferIds }),
  });
}

export function removeGolfersFromGroup(groupId: string, golferIds: string[]): Promise<RemoveGolfersFromGroupResponse> {
  return apiFetch<RemoveGolfersFromGroupResponse>(`/api/groups/${groupId}/members`, {
    method: 'DELETE',
    body: JSON.stringify({ golferIds }),
  });
}

export function setGroupMemberScorerStatus(
  groupId: string,
  memberGolferId: string,
  isScorer: boolean,
): Promise<SetGroupMemberScorerStatusResponse> {
  return apiFetch<SetGroupMemberScorerStatusResponse>(
    `/api/groups/${groupId}/members/${memberGolferId}/scorer-status`,
    {
      method: 'PUT',
      body: JSON.stringify({ isScorer }),
    },
  );
}

export function getGroupReportYears(groupId: string): Promise<number[]> {
  return apiFetch<number[]>(`/api/groups/${groupId}/reports/years`);
}

export function getGroupYearEndReport(groupId: string, year: number): Promise<GroupYearEndReportResponse> {
  return apiFetch<GroupYearEndReportResponse>(`/api/groups/${groupId}/reports/year/${year}`);
}
