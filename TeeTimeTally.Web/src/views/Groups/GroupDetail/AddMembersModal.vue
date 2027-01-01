<script setup lang="ts">
import { ref, computed } from 'vue';
import { CheckCircle2, Search, UserPlus, X } from '@lucide/vue';
import * as golfersApi from '@/api/golfers';
import * as groupsApi from '@/api/groups';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import type { Golfer, GroupMember } from '@/models';
import CreateGolferModal from './CreateGolferModal.vue';

const props = defineProps<{
  groupId: string;
  currentGroupMembers: GroupMember[];
}>();

const emit = defineEmits<{ (e: 'membersAdded'): void; (e: 'close'): void }>();

const currentUser = useCurrentUserStore();
const dialogRef = ref<HTMLDialogElement | null>(null);
const createGolferModalRef = ref<InstanceType<typeof CreateGolferModal> | null>(null);

const searchTerm = ref('');
const searchResults = ref<Golfer[]>([]);
const selectedGolfers = ref<Golfer[]>([]);
const isSearching = ref(false);
const isAdding = ref(false);
const error = ref<string | null>(null);

const displayableGolfers = computed(() => {
  const memberIds = new Set(props.currentGroupMembers.map((m) => m.golferId));
  const selectedIds = new Set(selectedGolfers.value.map((g) => g.id));
  const remaining = searchResults.value.filter((g) => !memberIds.has(g.id) && !selectedIds.has(g.id));
  return [...selectedGolfers.value, ...remaining];
});

function isSelected(golferId: string) {
  return selectedGolfers.value.some((g) => g.id === golferId);
}

function toggleSelection(golfer: Golfer) {
  if (isSelected(golfer.id)) {
    selectedGolfers.value = selectedGolfers.value.filter((g) => g.id !== golfer.id);
  } else {
    selectedGolfers.value.push(golfer);
  }
}

async function searchAvailableGolfers() {
  isSearching.value = true;
  error.value = null;
  try {
    searchResults.value = await golfersApi.searchGolfers({
      search: searchTerm.value.trim() || undefined,
      limit: 50,
    });
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to search golfers.');
    searchResults.value = [];
  } finally {
    isSearching.value = false;
  }
}

async function addSelectedMembers() {
  if (selectedGolfers.value.length === 0) return;
  isAdding.value = true;
  error.value = null;
  try {
    await groupsApi.addGolfersToGroup(
      props.groupId,
      selectedGolfers.value.map((g) => g.id),
    );
    emit('membersAdded');
    closeModal();
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to add members.');
  } finally {
    isAdding.value = false;
  }
}

function handleGolferCreated(newGolfer: Golfer) {
  if (!isSelected(newGolfer.id)) {
    selectedGolfers.value.unshift(newGolfer);
  }
}

function openModal() {
  searchTerm.value = '';
  selectedGolfers.value = [];
  searchResults.value = [];
  error.value = null;
  dialogRef.value?.showModal();
  searchAvailableGolfers();
}

function closeModal() {
  dialogRef.value?.close();
  emit('close');
}

function handleBackdropClick(event: MouseEvent) {
  if (event.target === dialogRef.value) {
    closeModal();
  }
}

defineExpose({ openModal, closeModal });
</script>

<template>
  <dialog
    ref="dialogRef"
    class="dialog-augusta dialog-augusta-lg"
    @cancel.prevent="closeModal"
    @click="handleBackdropClick"
  >
    <div class="flex max-h-[88vh] flex-col">
      <div class="card-augusta-header">
        <h3 class="m-0 text-lg font-semibold text-white">Add Members to Group</h3>
        <button type="button" class="cursor-pointer border-0 bg-transparent p-1 text-white" aria-label="Close" @click="closeModal">
          <X class="h-5 w-5" />
        </button>
      </div>

      <div class="flex-1 overflow-y-auto p-5">
        <div v-if="currentUser.isAnyScorerOrAdmin" class="mb-3 flex justify-end">
          <button
            type="button"
            class="btn-gold btn-augusta-sm rounded-full px-3"
            @click="createGolferModalRef?.openModal()"
          >
            <UserPlus class="h-3.5 w-3.5" />
            <span>Create New Golfer</span>
          </button>
        </div>

        <form class="mb-4 flex gap-2" @submit.prevent="searchAvailableGolfers">
          <input
            v-model="searchTerm"
            type="text"
            class="input-augusta flex-1"
            placeholder="Search golfers by name or email..."
          />
          <button type="submit" class="btn-augusta-outline">
            <Search class="h-4 w-4" />
            <span>Search</span>
          </button>
        </form>

        <div v-if="isSearching" class="my-6 flex justify-center">
          <span class="spinner-augusta spinner-augusta-sm" role="status"></span>
        </div>
        <div v-else-if="error" class="alert-augusta-danger py-2 text-sm">{{ error }}</div>
        <div
          v-else-if="displayableGolfers.length === 0"
          class="rounded-lg border border-[var(--clubhouse-border)] p-4 text-center text-sm text-slate-600"
        >
          No available golfers found matching your search.
        </div>

        <ul v-else class="m-0 list-none divide-y divide-[var(--clubhouse-border)] rounded-lg border border-[var(--clubhouse-border)] p-0">
          <li
            v-for="golfer in displayableGolfers"
            :key="golfer.id"
            class="flex items-center justify-between px-3 py-2.5 transition-colors"
            :class="isSelected(golfer.id) ? 'bg-[var(--augusta-sage)]' : 'bg-white hover:bg-slate-50'"
          >
            <label class="flex flex-1 cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                class="h-4 w-4 accent-[var(--augusta-green)]"
                :checked="isSelected(golfer.id)"
                @change="toggleSelection(golfer)"
              />
              <span>
                <strong>{{ golfer.fullName }}</strong>
                <span class="ml-1 text-xs text-slate-500">({{ golfer.email }})</span>
              </span>
            </label>
            <CheckCircle2 v-if="isSelected(golfer.id)" class="h-4 w-4 shrink-0 text-[var(--augusta-green)]" aria-label="Selected" />
          </li>
        </ul>
      </div>

      <div class="flex justify-end gap-2 border-t border-[var(--clubhouse-border)] px-5 py-3">
        <button type="button" class="btn-augusta-secondary rounded-full px-4" @click="closeModal">Close</button>
        <button
          type="button"
          class="btn-augusta rounded-full px-5"
          :disabled="selectedGolfers.length === 0 || isAdding"
          @click="addSelectedMembers"
        >
          <span v-if="isAdding" class="spinner-augusta spinner-augusta-sm"></span>
          <span>Add Selected ({{ selectedGolfers.length }})</span>
        </button>
      </div>
    </div>
  </dialog>

  <CreateGolferModal ref="createGolferModalRef" @golfer-created="handleGolferCreated" />
</template>
