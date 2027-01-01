<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { ArrowLeft, PlayCircle } from '@lucide/vue';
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
  <div class="mb-8">
    <button
      type="button"
      class="btn-augusta-outline btn-augusta-sm mb-4 rounded-full px-3"
      @click="router.push({ name: 'groups-index' })"
    >
      <ArrowLeft class="h-4 w-4" />
      <span>Back to Groups</span>
    </button>

    <div v-if="isLoading && !group" class="flex justify-center py-10">
      <span class="spinner-augusta" role="status"></span>
    </div>

    <div v-else-if="error" class="alert-augusta-danger">{{ error }}</div>

    <div v-else-if="group">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 class="m-0 text-3xl font-bold text-[var(--clubhouse-ink)]">{{ group.name }}</h1>
        <RouterLink
          v-if="currentUser.isScorerFor(group.id) && group.activeFinancialConfiguration"
          :to="{ name: 'create-round', query: { groupId: group.id } }"
          class="btn-augusta rounded-full px-5"
        >
          <PlayCircle class="h-4 w-4" />
          <span>Start New Round</span>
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

    <div v-else class="alert-augusta-warning">Group not found.</div>
  </div>
</template>
