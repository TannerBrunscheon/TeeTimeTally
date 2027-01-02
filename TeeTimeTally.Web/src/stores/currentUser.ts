import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import * as golfersApi from '@/api/golfers';
import { getErrorMessage } from '@/lib/api';
import { authSession } from '@/lib/authSession';
import type { MyGolferProfile } from '@/models';

export const useCurrentUserStore = defineStore('currentUser', () => {
  const profile = ref<MyGolferProfile | null>(null);
  const isLoadingProfile = ref(false);
  const isUpdatingProfile = ref(false);
  const profileError = ref<string | null>(null);
  let inflightLoad: Promise<MyGolferProfile | null> | null = null;

  const isAuthLoading = computed(() => authSession.isLoading.value);
  const isLoading = computed(() => authSession.isLoading.value || isLoadingProfile.value);
  const isAuthenticated = computed(() => authSession.isAuthenticated.value && profile.value !== null);
  const profileImage = computed(() => authSession.userPicture.value);

  const isAdmin = computed(() => profile.value?.isSystemAdmin === true);
  const isAnyScorerOrAdmin = computed(
    () => isAdmin.value || (profile.value?.scorerGroupIds.length ?? 0) > 0,
  );

  function isScorerFor(groupId: string | undefined | null): boolean {
    if (!groupId || !profile.value) return false;
    return profile.value.isSystemAdmin || profile.value.scorerGroupIds.includes(groupId);
  }

  function isMemberOf(groupId: string | undefined | null): boolean {
    if (!groupId || !profile.value) return false;
    return profile.value.isSystemAdmin || profile.value.memberGroupIds.includes(groupId);
  }

  async function loadProfile(force = false): Promise<MyGolferProfile | null> {
    if (!authSession.isAuthenticated.value) {
      profile.value = null;
      return null;
    }
    if (profile.value && !force) {
      return profile.value;
    }
    if (inflightLoad && !force) {
      return inflightLoad;
    }

    isLoadingProfile.value = true;
    profileError.value = null;

    inflightLoad = golfersApi
      .getMyProfile()
      .then((data) => {
        profile.value = data;
        return data;
      })
      .catch((err) => {
        profileError.value = getErrorMessage(err, 'Failed to load your golfer profile.');
        profile.value = null;
        return null;
      })
      .finally(() => {
        isLoadingProfile.value = false;
        inflightLoad = null;
      });

    return inflightLoad;
  }

  async function updateFullName(newFullName: string): Promise<void> {
    isUpdatingProfile.value = true;
    try {
      const updated = await golfersApi.updateMyProfile(newFullName);
      if (profile.value) {
        profile.value = {
          ...profile.value,
          fullName: updated.fullName,
          updatedAt: updated.updatedAt,
        };
      }
    } finally {
      isUpdatingProfile.value = false;
    }
  }

  function login(returnTo?: string): Promise<void> {
    return authSession.login(returnTo);
  }

  function register(): Promise<void> {
    return authSession.register();
  }

  function logout(): Promise<void> {
    profile.value = null;
    return authSession.logout();
  }

  return {
    profile,
    profileImage,
    isAuthLoading,
    isLoading,
    isLoadingProfile,
    isUpdatingProfile,
    profileError,
    isAuthenticated,
    isAdmin,
    isAnyScorerOrAdmin,
    isScorerFor,
    isMemberOf,
    loadProfile,
    updateFullName,
    login,
    register,
    logout,
  };
});
