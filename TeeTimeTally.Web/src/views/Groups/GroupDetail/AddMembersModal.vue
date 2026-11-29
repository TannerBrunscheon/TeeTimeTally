<script setup lang="ts">
import { ref, computed } from 'vue';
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
const createGolferModalRef = ref<InstanceType<typeof CreateGolferModal> | null>(null);

const isOpen = ref(false);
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
  isOpen.value = true;
  searchAvailableGolfers();
}

function closeModal() {
  isOpen.value = false;
  emit('close');
}

defineExpose({ openModal, closeModal });
</script>

<template>
  <div v-if="isOpen" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.45);">
    <div class="modal-dialog modal-lg modal-dialog-scrollable modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header" style="background-color: var(--augusta-green); color: #fff;">
          <h5 class="modal-title">Add Members to Group</h5>
          <button type="button" class="btn-close btn-close-white" @click="closeModal"></button>
        </div>

        <div class="modal-body">
          <div v-if="currentUser.isAnyScorerOrAdmin" class="d-flex justify-content-end mb-3">
            <button
              type="button"
              class="btn btn-gold btn-sm rounded-pill px-3"
              @click="createGolferModalRef?.openModal()"
            >
              <i class="bi bi-person-plus-fill me-1"></i>Create New Golfer
            </button>
          </div>

          <form @submit.prevent="searchAvailableGolfers" class="mb-3">
            <div class="input-group">
              <input
                v-model="searchTerm"
                type="text"
                class="form-control"
                placeholder="Search golfers by name or email..."
              />
              <button class="btn btn-outline-primary" type="submit">
                <i class="bi bi-search me-1"></i>Search
              </button>
            </div>
          </form>

          <div v-if="isSearching" class="text-center my-3">
            <div class="spinner-border spinner-border-sm text-primary"></div>
          </div>
          <div v-else-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
          <div v-else-if="displayableGolfers.length === 0" class="alert alert-light border small">
            No available golfers found matching your search.
          </div>

          <ul v-else class="list-group">
            <li
              v-for="golfer in displayableGolfers"
              :key="golfer.id"
              class="list-group-item d-flex align-items-center justify-content-between"
              :class="{ 'list-group-item-success': isSelected(golfer.id) }"
            >
              <label class="d-flex align-items-center gap-2 mb-0 flex-grow-1" style="cursor: pointer;">
                <input
                  type="checkbox"
                  class="form-check-input mt-0"
                  :checked="isSelected(golfer.id)"
                  @change="toggleSelection(golfer)"
                />
                <span>
                  <strong>{{ golfer.fullName }}</strong>
                  <span class="text-muted small ms-1">({{ golfer.email }})</span>
                </span>
              </label>
              <i v-if="isSelected(golfer.id)" class="bi bi-check-circle-fill text-success" aria-label="Selected"></i>
            </li>
          </ul>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary rounded-pill" @click="closeModal">Close</button>
          <button
            type="button"
            class="btn btn-primary rounded-pill px-4"
            :disabled="selectedGolfers.length === 0 || isAdding"
            @click="addSelectedMembers"
          >
            <span v-if="isAdding" class="spinner-border spinner-border-sm me-1"></span>
            Add Selected ({{ selectedGolfers.length }})
          </button>
        </div>
      </div>
    </div>
  </div>

  <CreateGolferModal ref="createGolferModalRef" @golfer-created="handleGolferCreated" />
</template>
