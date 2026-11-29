<script setup lang="ts">
import { ref, onMounted } from 'vue';
import * as adminApi from '@/api/admin';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import type { AdminGolferItem } from '@/models';

const currentUser = useCurrentUserStore();

const golfers = ref<AdminGolferItem[]>([]);
const searchTerm = ref('');
const includeDeleted = ref(true);
const isLoading = ref(false);
const busyId = ref<string | null>(null);
const error = ref<string | null>(null);

async function loadGolfers() {
  isLoading.value = true;
  error.value = null;
  try {
    golfers.value = await adminApi.listAdminGolfers(searchTerm.value.trim() || undefined, includeDeleted.value);
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load golfers.');
  } finally {
    isLoading.value = false;
  }
}

async function toggleAdmin(golfer: AdminGolferItem) {
  const nextAdmin = !golfer.isSystemAdmin;
  if (
    !window.confirm(
      `${nextAdmin ? 'Promote' : 'Remove System Admin from'} ${golfer.fullName}?`,
    )
  ) {
    return;
  }
  busyId.value = golfer.id;
  error.value = null;
  try {
    await adminApi.setGolferAdminStatus(golfer.id, nextAdmin);
    golfer.isSystemAdmin = nextAdmin;
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to update Admin role.');
  } finally {
    busyId.value = null;
  }
}

async function deactivate(golfer: AdminGolferItem) {
  if (!window.confirm(`Deactivate ${golfer.fullName}? They will not be able to access TeeTimeTally until restored.`)) {
    return;
  }
  busyId.value = golfer.id;
  error.value = null;
  try {
    await adminApi.deactivateGolfer(golfer.id);
    await loadGolfers();
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to deactivate golfer.');
  } finally {
    busyId.value = null;
  }
}

async function restore(golfer: AdminGolferItem) {
  busyId.value = golfer.id;
  error.value = null;
  try {
    await adminApi.restoreGolfer(golfer.id);
    await loadGolfers();
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to restore golfer.');
  } finally {
    busyId.value = null;
  }
}

onMounted(loadGolfers);
</script>

<template>
  <div class="mb-5">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
      <div>
        <h1 class="mb-1">Admin Dashboard</h1>
        <p class="text-muted small mb-0">
          Manage System Admin access and active golfer accounts. Per-group Scorer roles are managed inside each group.
        </p>
      </div>
      <span class="badge badge-gold px-3 py-2 rounded-pill">
        <i class="bi bi-shield-lock-fill me-1"></i>System Admin
      </span>
    </div>

    <div class="card shadow-sm">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span><i class="bi bi-people-fill me-2"></i>All Golfers ({{ golfers.length }})</span>
        <div class="form-check form-switch mb-0">
          <input
            id="includeDeletedSwitch"
            v-model="includeDeleted"
            class="form-check-input"
            type="checkbox"
            @change="loadGolfers"
          />
          <label class="form-check-label small" for="includeDeletedSwitch">Show deactivated</label>
        </div>
      </div>

      <div class="card-body">
        <form @submit.prevent="loadGolfers" class="mb-3">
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

        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>

        <div v-if="isLoading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
        </div>

        <div v-else-if="golfers.length === 0" class="alert alert-light border text-center mb-0">
          No golfers match your filter.
        </div>

        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Golfer</th>
                <th>Auth0 Linked</th>
                <th class="text-center">Groups / Scorer</th>
                <th class="text-center">Role</th>
                <th class="text-center">Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="g in golfers" :key="g.id" :class="{ 'table-secondary text-muted': g.isDeleted }">
                <td>
                  <div class="fw-semibold">{{ g.fullName }}</div>
                  <div class="small text-muted">{{ g.email || 'No email' }}</div>
                </td>
                <td>
                  <span v-if="g.auth0UserId" class="badge bg-success-subtle text-success border border-success-subtle">
                    <i class="bi bi-check-circle me-1"></i>Linked
                  </span>
                  <span v-else class="badge bg-secondary-subtle text-secondary border">Pending signup</span>
                </td>
                <td class="text-center tabular-nums">
                  <span>{{ g.groupCount }}</span>
                  <span v-if="g.scorerGroupCount > 0" class="badge badge-augusta ms-1">
                    {{ g.scorerGroupCount }} scorer
                  </span>
                </td>
                <td class="text-center">
                  <span v-if="g.isSystemAdmin" class="badge badge-gold">Admin</span>
                  <span v-else class="badge bg-light text-dark border">User</span>
                </td>
                <td class="text-center">
                  <span v-if="g.isDeleted" class="badge bg-danger">Deactivated</span>
                  <span v-else class="badge bg-success">Active</span>
                </td>
                <td class="text-end">
                  <div class="d-inline-flex gap-2">
                    <button
                      v-if="!g.isDeleted"
                      class="btn btn-sm rounded-pill"
                      :class="g.isSystemAdmin ? 'btn-outline-secondary' : 'btn-outline-primary'"
                      :disabled="busyId === g.id || g.id === currentUser.profile?.id"
                      :title="g.id === currentUser.profile?.id ? 'You cannot demote yourself' : ''"
                      @click="toggleAdmin(g)"
                    >
                      {{ g.isSystemAdmin ? 'Remove Admin' : 'Make Admin' }}
                    </button>

                    <button
                      v-if="!g.isDeleted"
                      class="btn btn-sm btn-outline-danger rounded-pill"
                      :disabled="busyId === g.id || g.id === currentUser.profile?.id"
                      @click="deactivate(g)"
                    >
                      Deactivate
                    </button>

                    <button
                      v-else
                      class="btn btn-sm btn-primary rounded-pill"
                      :disabled="busyId === g.id"
                      @click="restore(g)"
                    >
                      Restore
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
