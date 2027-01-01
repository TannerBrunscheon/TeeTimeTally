import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getGroupById: vi.fn(),
  getGroupMembers: vi.fn(),
  getCourseById: vi.fn(),
  push: vi.fn(),
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

vi.mock('@/api/groups', () => ({
  getGroupById: mocks.getGroupById,
  getGroupMembers: mocks.getGroupMembers,
}));

vi.mock('@/api/courses', () => ({
  getCourseById: mocks.getCourseById,
}));

import { useGroupDetail } from '../useGroupDetail';

describe('useGroupDetail', () => {
  it('reads defaultCourseName directly from GroupResponse without calling getCourseById', async () => {
    mocks.getGroupById.mockResolvedValue({
      id: 'g-1',
      name: 'Morning Crew',
      defaultCourseId: 'c-1',
      defaultCourseName: 'Pebble Beach',
      activeFinancialConfiguration: null,
      createdByGolferId: null,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      isDeleted: false,
      deletedAt: null,
    });
    mocks.getGroupMembers.mockResolvedValue([]);

    const detail = useGroupDetail('g-1');
    await detail.loadGroupData();

    expect(detail.defaultCourseName.value).toBe('Pebble Beach');
    expect(mocks.getCourseById).not.toHaveBeenCalled();
  });
});
