<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useCurrentUserStore } from '@/stores/currentUser';
import * as groupsApi from '@/api/groups';
import { getErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Group } from '@/models';

const currentUser = useCurrentUserStore();
const router = useRouter();

const groups = ref<Group[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);
const deletingId = ref<string | null>(null);

async function loadGroups() {
  isLoading.value = true;
  error.value = null;
  try {
    groups.value = await groupsApi.getAllGroups();
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load groups.');
  } finally {
    isLoading.value = false;
  }
}

async function handleDeleteGroup(group: Group) {
  if (!window.confirm(`Delete "${group.name}"? This action cannot be undone.`)) return;
  deletingId.value = group.id;
  error.value = null;
  try {
    await groupsApi.deleteGroup(group.id);
    groups.value = groups.value.filter((g) => g.id !== group.id);
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to delete group.');
  } finally {
    deletingId.value = null;
  }
}

onMounted(loadGroups);
</script>

<template>
  <div class="mb-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="mb-0">Your Groups</h1>
      <button class="btn btn-primary rounded-pill px-4" @click="router.push({ name: 'create-group' })">
        <i class="bi bi-plus-circle me-1"></i>New Group
      </button>
    </div>

    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

    <div v-else-if="groups.length === 0" class="alert alert-light border text-center py-4">
      <p class="mb-2">You are not in any golf groups yet.</p>
      <button class="btn btn-primary btn-sm rounded-pill" @click="router.push({ name: 'create-group' })">
        Create Your First Group
      </button>
    </div>

    <div v-else class="row g-3">
      <div v-for="group in groups" :key="group.id" class="col-md-6">
        <div class="card h-100 shadow-sm group-card">
          <div class="card-body d-flex flex-column justify-content-between">
            <div role="button" @click="router.push({ name: 'group-detail', params: { groupId: group.id } })">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <h4 class="card-title mb-0 text-primary">{{ group.name }}</h4>
                <span v-if="currentUser.isScorerFor(group.id)" class="text-muted small">
                  {{ currentUser.isAdmin ? 'Admin' : 'Scorer' }}
                </span>
              </div>
              <p class="small text-muted mb-2">
                <span v-if="group.activeFinancialConfiguration" class="tabular-nums">
                  Buy-in: {{ formatCurrency(group.activeFinancialConfiguration.buyInAmount) }}
                </span>
                <span v-else>Financials not configured</span>
                &middot; Created {{ formatDate(group.createdAt) }}
              </p>
            </div>

            <div class="d-flex justify-content-end gap-2 mt-3 pt-2 border-top">
              <button
                class="btn btn-outline-primary btn-sm rounded-pill px-3"
                @click="router.push({ name: 'group-detail', params: { groupId: group.id } })"
              >
                <i class="bi bi-eye me-1"></i>Open
              </button>
              <button
                v-if="currentUser.isAdmin"
                class="btn btn-outline-danger btn-sm rounded-pill px-3"
                :disabled="deletingId === group.id"
                @click="handleDeleteGroup(group)"
              >
                <i class="bi bi-trash me-1"></i>Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.group-card {
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.group-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 75, 52, 0.12) !important;
}
</style>
