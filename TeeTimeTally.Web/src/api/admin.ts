import { apiFetch } from '@/lib/api';
import type { AdminGolferItem } from '@/models';

export function listAdminGolfers(search?: string, includeDeleted = true): Promise<AdminGolferItem[]> {
  const qs = new URLSearchParams();
  if (search) qs.set('search', search);
  qs.set('includeDeleted', String(includeDeleted));
  return apiFetch<AdminGolferItem[]>(`/api/admin/golfers?${qs.toString()}`);
}

export function setGolferAdminStatus(golferId: string, isSystemAdmin: boolean): Promise<void> {
  return apiFetch<void>(`/api/admin/golfers/${golferId}/admin-status`, {
    method: 'PUT',
    body: JSON.stringify({ isSystemAdmin }),
  });
}

export function deactivateGolfer(golferId: string): Promise<void> {
  return apiFetch<void>(`/api/golfers/${golferId}`, { method: 'DELETE' });
}

export function restoreGolfer(golferId: string): Promise<void> {
  return apiFetch<void>(`/api/admin/golfers/${golferId}/restore`, { method: 'PUT' });
}
