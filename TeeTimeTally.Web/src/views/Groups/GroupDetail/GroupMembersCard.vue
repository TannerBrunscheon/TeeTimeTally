<script setup lang="ts">
import { ref, computed } from 'vue';
import { UserCheck, UserMinus, UserPlus, Users, UserX, X } from '@lucide/vue';
import * as groupsApi from '@/api/groups';
import { useCurrentUserStore } from '@/stores/currentUser';
import { usePagination } from '@/composables/usePagination';
import { getErrorMessage } from '@/lib/api';
import type { Group, GroupMember } from '@/models';
import PaginationFooter from '@/components/PaginationFooter.vue';
import AddMembersModal from './AddMembersModal.vue';

const props = defineProps<{
  group: Group;
  groupMembers: GroupMember[];
}>();

const emit = defineEmits<{ (e: 'membersUpdated'): void }>();

const currentUser = useCurrentUserStore();
const addMembersModalRef = ref<InstanceType<typeof AddMembersModal> | null>(null);
const removeDialogRef = ref<HTMLDialogElement | null>(null);
const scorerDialogRef = ref<HTMLDialogElement | null>(null);

const isManaging = ref(false);
const actionError = ref<string | null>(null);

const memberToRemove = ref<GroupMember | null>(null);
const memberToToggleScorer = ref<GroupMember | null>(null);

const canManageMembers = computed(() => currentUser.isScorerFor(props.group.id));

const sortedMembers = computed(() =>
  props.groupMembers.toSorted((a, b) =>
    a.fullName.localeCompare(b.fullName, undefined, { sensitivity: 'base' }),
  ),
);

const {
  currentPage,
  totalItems,
  totalPages,
  pagedItems: pagedMembers,
  rangeStart,
  rangeEnd,
} = usePagination(sortedMembers, 10);

function openAddMembersModal() {
  addMembersModalRef.value?.openModal();
}

function openRemoveDialog(member: GroupMember) {
  memberToRemove.value = member;
  removeDialogRef.value?.showModal();
}

function closeRemoveDialog() {
  removeDialogRef.value?.close();
  memberToRemove.value = null;
}

function openScorerDialog(member: GroupMember) {
  memberToToggleScorer.value = member;
  scorerDialogRef.value?.showModal();
}

function closeScorerDialog() {
  scorerDialogRef.value?.close();
  memberToToggleScorer.value = null;
}

async function confirmRemoveMember() {
  if (!memberToRemove.value) return;
  isManaging.value = true;
  actionError.value = null;
  try {
    await groupsApi.removeGolfersFromGroup(props.group.id, [memberToRemove.value.golferId]);
    closeRemoveDialog();
    emit('membersUpdated');
  } catch (err) {
    actionError.value = getErrorMessage(err, 'Failed to remove member.');
  } finally {
    isManaging.value = false;
  }
}

async function confirmToggleScorer() {
  if (!memberToToggleScorer.value) return;
  isManaging.value = true;
  actionError.value = null;
  try {
    await groupsApi.setGroupMemberScorerStatus(
      props.group.id,
      memberToToggleScorer.value.golferId,
      !memberToToggleScorer.value.isScorer,
    );
    closeScorerDialog();
    emit('membersUpdated');
  } catch (err) {
    actionError.value = getErrorMessage(err, 'Failed to update scorer status.');
  } finally {
    isManaging.value = false;
  }
}
</script>

<template>
  <div class="card-augusta mb-5">
    <div class="card-augusta-header">
      <span class="flex items-center gap-2">
        <Users class="h-4 w-4" />
        <span>Group Members ({{ props.groupMembers.length }})</span>
      </span>
      <button
        v-if="canManageMembers"
        type="button"
        class="btn-augusta-light-outline rounded-full px-3"
        @click="openAddMembersModal"
      >
        <UserPlus class="h-3.5 w-3.5" />
        <span>Add Members</span>
      </button>
    </div>

    <div class="card-augusta-body">
      <div v-if="actionError" class="alert-augusta-danger mb-3 py-2 text-sm">{{ actionError }}</div>

      <div
        v-if="props.groupMembers.length === 0"
        class="rounded-lg border border-[var(--clubhouse-border)] py-6 text-center text-sm text-slate-600"
      >
        No members in this group yet.
      </div>

      <ul v-else class="m-0 list-none divide-y divide-[var(--clubhouse-border)] p-0">
        <li
          v-for="member in pagedMembers"
          :key="member.golferId"
          class="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
        >
          <div class="text-sm">
            <strong>{{ member.fullName }}</strong>
            <span class="ml-2 text-slate-500">{{ member.email }}</span>
            <span v-if="member.isScorer" class="ml-2 text-slate-500">&middot; Scorer</span>
          </div>

          <div v-if="canManageMembers && member.golferId !== currentUser.profile?.id" class="flex gap-2">
            <button
              type="button"
              class="btn-augusta-outline btn-augusta-sm rounded-full"
              :disabled="isManaging"
              @click="openScorerDialog(member)"
            >
              <UserMinus v-if="member.isScorer" class="h-3.5 w-3.5" />
              <UserCheck v-else class="h-3.5 w-3.5" />
              <span>{{ member.isScorer ? 'Demote' : 'Make Scorer' }}</span>
            </button>
            <button
              type="button"
              class="btn-augusta-danger-outline btn-augusta-sm rounded-full"
              :disabled="isManaging"
              @click="openRemoveDialog(member)"
            >
              <UserX class="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </li>
      </ul>

      <PaginationFooter
        v-model:current-page="currentPage"
        :total-pages="totalPages"
        :total-items="totalItems"
        :range-start="rangeStart"
        :range-end="rangeEnd"
      />
    </div>
  </div>

  <AddMembersModal
    ref="addMembersModalRef"
    :group-id="props.group.id"
    :current-group-members="props.groupMembers"
    @members-added="emit('membersUpdated')"
  />

  <!-- Native <dialog>: Remove Member -->
  <dialog ref="removeDialogRef" class="dialog-augusta" closedby="any" @cancel.prevent="closeRemoveDialog">
    <div v-if="memberToRemove">
      <div class="flex items-center justify-between bg-red-600 px-5 py-3 text-white">
        <h3 class="m-0 text-lg font-semibold">Remove Member</h3>
        <button type="button" class="cursor-pointer border-0 bg-transparent p-1 text-white" aria-label="Close" @click="closeRemoveDialog">
          <X class="h-5 w-5" />
        </button>
      </div>
      <div class="p-5 text-sm">
        Remove <strong>{{ memberToRemove.fullName }}</strong> from this group?
      </div>
      <div class="flex justify-end gap-2 border-t border-[var(--clubhouse-border)] px-5 py-3">
        <button type="button" class="btn-augusta-secondary rounded-full px-4" @click="closeRemoveDialog">Cancel</button>
        <button type="button" class="btn-augusta-danger rounded-full px-4" :disabled="isManaging" @click="confirmRemoveMember">
          <span v-if="isManaging" class="spinner-augusta spinner-augusta-sm"></span>
          <span>Remove</span>
        </button>
      </div>
    </div>
  </dialog>

  <!-- Native <dialog>: Toggle Scorer -->
  <dialog ref="scorerDialogRef" class="dialog-augusta" closedby="any" @cancel.prevent="closeScorerDialog">
    <div v-if="memberToToggleScorer">
      <div class="card-augusta-header">
        <h3 class="m-0 text-lg font-semibold text-white">Change Scorer Status</h3>
        <button type="button" class="cursor-pointer border-0 bg-transparent p-1 text-white" aria-label="Close" @click="closeScorerDialog">
          <X class="h-5 w-5" />
        </button>
      </div>
      <div class="p-5 text-sm">
        {{ memberToToggleScorer.isScorer ? 'Demote' : 'Promote' }}
        <strong>{{ memberToToggleScorer.fullName }}</strong>
        to {{ memberToToggleScorer.isScorer ? 'a regular member' : 'a Scorer' }} for this group?
      </div>
      <div class="flex justify-end gap-2 border-t border-[var(--clubhouse-border)] px-5 py-3">
        <button type="button" class="btn-augusta-secondary rounded-full px-4" @click="closeScorerDialog">Cancel</button>
        <button type="button" class="btn-augusta rounded-full px-4" :disabled="isManaging" @click="confirmToggleScorer">
          <span v-if="isManaging" class="spinner-augusta spinner-augusta-sm"></span>
          <span>Confirm</span>
        </button>
      </div>
    </div>
  </dialog>
</template>
