<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useGroupDetail } from '@/composables/useGroupDetail';
import GroupInfoCard from './GroupDetail/GroupInfoCard.vue';
import FinancialEditorCard from './GroupDetail/FinancialEditorCard.vue';
import GroupMembersCard from './GroupDetail/GroupMembersCard.vue';
import GroupRoundHistoryCard from './GroupDetail/GroupRoundHistoryCard.vue';
import GroupYearReportsSection from './GroupDetail/GroupYearReportsSection.vue';

const props = defineProps<{ groupId: string }>();
const router = useRouter();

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
      <h1 class="mb-3">{{ group.name }}</h1>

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
