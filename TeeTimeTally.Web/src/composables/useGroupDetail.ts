import { ref, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import * as groupsApi from '@/api/groups';
import * as coursesApi from '@/api/courses';
import { getErrorMessage } from '@/lib/api';
import type { Group, GroupMember } from '@/models';

export function useGroupDetail(initialGroupId: string) {
  const router = useRouter();

  const groupIdRef = ref<string>(initialGroupId);
  const group = ref<Group | null>(null);
  const groupMembers = ref<GroupMember[]>([]);
  const defaultCourseName = ref<string>('N/A');
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const financialCardMode = ref<'view' | 'editForm'>('view');

  async function loadGroupData() {
    const gid = groupIdRef.value;
    if (!gid) {
      router.push({ name: 'groups-index' });
      return;
    }

    isLoading.value = true;
    error.value = null;
    try {
      const [loadedGroup, members] = await Promise.all([
        groupsApi.getGroupById(gid),
        groupsApi.getGroupMembers(gid),
      ]);
      group.value = loadedGroup;
      groupMembers.value = members;

      if (loadedGroup.defaultCourseId) {
        try {
          const course = await coursesApi.getCourseById(loadedGroup.defaultCourseId);
          defaultCourseName.value = course.name;
        } catch {
          defaultCourseName.value = 'N/A';
        }
      } else {
        defaultCourseName.value = 'N/A';
      }
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to load group details.');
      group.value = null;
      groupMembers.value = [];
    } finally {
      isLoading.value = false;
    }
  }

  async function refreshAndRestoreScroll() {
    const scrollY = window.scrollY;
    await loadGroupData();
    await nextTick();
    window.scrollTo(0, scrollY);
  }

  function handleEditFinancialsClicked() {
    financialCardMode.value = 'editForm';
  }

  async function handleFinancialsSuccessfullyUpdated() {
    await refreshAndRestoreScroll();
    financialCardMode.value = 'view';
  }

  function handleCancelFinancialEdit() {
    financialCardMode.value = 'view';
  }

  return {
    groupIdRef,
    group,
    groupMembers,
    defaultCourseName,
    isLoading,
    error,
    financialCardMode,
    loadGroupData,
    handleGroupUpdated: refreshAndRestoreScroll,
    handleEditFinancialsClicked,
    handleFinancialsSuccessfullyUpdated,
    handleCancelFinancialEdit,
    handleMembersUpdated: refreshAndRestoreScroll,
  };
}
