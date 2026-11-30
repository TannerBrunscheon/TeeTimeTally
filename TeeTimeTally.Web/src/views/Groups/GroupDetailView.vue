<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useCurrentUserStore } from '@/stores/currentUser';
import { useGroupDetail } from '@/composables/useGroupDetail';
import GroupInfoCard from './GroupDetail/GroupInfoCard.vue';
import FinancialEditorCard from './GroupDetail/FinancialEditorCard.vue';
import GroupMembersCard from './GroupDetail/GroupMembersCard.vue';
import GroupRoundHistoryCard from './GroupDetail/GroupRoundHistoryCard.vue';
import GroupYearReportsSection from './GroupDetail/GroupYearReportsSection.vue';

const props = defineProps<{ groupId: string }>();
const router = useRouter();
const currentUser = useCurrentUserStore();

const {
  groupIdRef,
  group,
  groupMembers,
  defaultCourseName,
  isLoading,
  error,
  financialCardMode,
  loadGroupData,
  handleGroupUpdated,
  handleEditFinancialsClicked,
  handleFinancialsSuccessfullyUpdated,
  handleCancelFinancialEdit,
  handleMembersUpdated,
} = useGroupDetail(props.groupId);

onMounted(loadGroupData);

watch(
  () => props.groupId,
  (newId) => {
    groupIdRef.value = newId;
    loadGroupData();
  },
);
</script>

<template>
  <div class="mb-5">
    <button class="btn btn-outline-primary btn-sm mb-3 rounded-pill" @click="router.push({ name: 'groups-index' })">
      <i class="bi bi-arrow-left me-1"></i>Back to Groups
    </button>

    <div v-if="isLoading && !group" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

    <div v-else-if="group">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 class="mb-0">{{ group.name }}</h1>
        <RouterLink
          v-if="currentUser.isScorerFor(group.id) && group.activeFinancialConfiguration"
          :to="{ name: 'create-round', query: { groupId: group.id } }"
          class="btn btn-primary rounded-pill"
        >
          <i class="bi bi-play-circle-fill me-1"></i>Start New Round
        </RouterLink>
      </div>

      <GroupInfoCard
        :group="group"
        :default-course-name="defaultCourseName"
        @group-updated="handleGroupUpdated"
      />

      <FinancialEditorCard
        :group="group"
        :mode="financialCardMode"
        @edit-clicked="handleEditFinancialsClicked"
        @financial-config-updated="handleFinancialsSuccessfullyUpdated"
        @cancel-edit="handleCancelFinancialEdit"
      />

      <GroupMembersCard
        :group="group"
        :group-members="groupMembers"
        @members-updated="handleMembersUpdated"
      />

      <GroupRoundHistoryCard :group-id="props.groupId" />
      <GroupYearReportsSection :group-id="props.groupId" />
    </div>

    <div v-else class="alert alert-warning">Group not found.</div>
  </div>
</template>
