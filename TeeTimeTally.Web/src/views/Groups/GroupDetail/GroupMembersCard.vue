<script setup lang="ts">
import { ref, computed } from 'vue';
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

const isManaging = ref(false);
const actionError = ref<string | null>(null);

const memberToRemove = ref<GroupMember | null>(null);
const memberToToggleScorer = ref<GroupMember | null>(null);

const canManageMembers = computed(() => currentUser.isScorerFor(props.group.id));

const sortedMembers = computed(() =>
  [...props.groupMembers].sort(
    (a, b) => Number(b.isScorer) - Number(a.isScorer) || a.fullName.localeCompare(b.fullName),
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

async function confirmRemoveMember() {
  if (!memberToRemove.value) return;
  isManaging.value = true;
  actionError.value = null;
  try {
    await groupsApi.removeGolfersFromGroup(props.group.id, [memberToRemove.value.golferId]);
    memberToRemove.value = null;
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
    memberToToggleScorer.value = null;
    emit('membersUpdated');
  } catch (err) {
    actionError.value = getErrorMessage(err, 'Failed to update scorer status.');
  } finally {
    isManaging.value = false;
  }
}
</script>

<template>
  <div class="card shadow-sm mb-4">
    <div class="card-header d-flex justify-content-between align-items-center">
      <span><i class="bi bi-people-fill me-2"></i>Group Members ({{ props.groupMembers.length }})</span>
      <button v-if="canManageMembers" class="btn btn-sm btn-light rounded-pill px-3" @click="openAddMembersModal">
        <i class="bi bi-person-plus me-1"></i>Add Members
      </button>
    </div>

    <div class="card-body">
      <div v-if="actionError" class="alert alert-danger py-2 small">{{ actionError }}</div>

      <div v-if="props.groupMembers.length === 0" class="alert alert-light border mb-0">
        No members in this group yet.
      </div>

      <ul v-else class="list-group list-group-flush">
        <li
          v-for="member in pagedMembers"
          :key="member.golferId"
          class="list-group-item d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 px-0"
        >
          <div>
            <strong>{{ member.fullName }}</strong>
            <span class="text-muted small ms-2">{{ member.email }}</span>
            <span v-if="member.isScorer" class="text-muted small ms-2">&middot; Scorer</span>
          </div>

          <div v-if="canManageMembers && member.golferId !== currentUser.profile?.id" class="d-flex gap-2">
            <button
              class="btn btn-sm btn-outline-primary rounded-pill"
              :disabled="isManaging"
              @click="memberToToggleScorer = member"
            >
              <i :class="member.isScorer ? 'bi bi-person-dash me-1' : 'bi bi-person-check me-1'"></i>
              {{ member.isScorer ? 'Demote' : 'Make Scorer' }}
            </button>
            <button
              class="btn btn-sm btn-outline-danger rounded-pill"
              :disabled="isManaging"
              @click="memberToRemove = member"
            >
              <i class="bi bi-person-x me-1"></i>Remove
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

  <!-- Remove Member Modal -->
  <div v-if="memberToRemove" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.45);">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header bg-danger text-white">
          <h5 class="modal-title">Remove Member</h5>
          <button type="button" class="btn-close btn-close-white" @click="memberToRemove = null"></button>
        </div>
        <div class="modal-body">
          Remove <strong>{{ memberToRemove.fullName }}</strong> from this group?
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary rounded-pill" @click="memberToRemove = null">Cancel</button>
          <button type="button" class="btn btn-danger rounded-pill" :disabled="isManaging" @click="confirmRemoveMember">
            <span v-if="isManaging" class="spinner-border spinner-border-sm me-1"></span>Remove
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Toggle Scorer Modal -->
  <div v-if="memberToToggleScorer" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.45);">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header" style="background-color: var(--augusta-green); color: #fff;">
          <h5 class="modal-title">Change Scorer Status</h5>
          <button type="button" class="btn-close btn-close-white" @click="memberToToggleScorer = null"></button>
        </div>
        <div class="modal-body">
          {{ memberToToggleScorer.isScorer ? 'Demote' : 'Promote' }}
          <strong>{{ memberToToggleScorer.fullName }}</strong>
          to {{ memberToToggleScorer.isScorer ? 'a regular member' : 'a Scorer' }} for this group?
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary rounded-pill" @click="memberToToggleScorer = null">Cancel</button>
          <button type="button" class="btn btn-primary rounded-pill" :disabled="isManaging" @click="confirmToggleScorer">
            <span v-if="isManaging" class="spinner-border spinner-border-sm me-1"></span>Confirm
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
