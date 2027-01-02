<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Users } from '@lucide/vue';
import * as adminApi from '@/api/admin';
import { useCurrentUserStore } from '@/stores/currentUser';
import { getErrorMessage } from '@/lib/api';
import type { AdminGolferItem } from '@/models';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const currentUser = useCurrentUserStore();
const confirmDialogRef = ref<InstanceType<typeof ConfirmDialog> | null>(null);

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
  const confirmed = await confirmDialogRef.value?.ask({
    title: nextAdmin ? 'Promote to System Admin' : 'Remove System Admin',
    message: `${nextAdmin ? 'Promote' : 'Remove System Admin from'} ${golfer.fullName}?`,
    confirmLabel: nextAdmin ? 'Promote' : 'Remove Admin',
    destructive: !nextAdmin,
  });
  if (!confirmed) return;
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
  const confirmed = await confirmDialogRef.value?.ask({
    title: 'Deactivate Golfer',
    message: `Deactivate ${golfer.fullName}? They will not be able to access TeeTimeTally until restored.`,
    confirmLabel: 'Deactivate',
    destructive: true,
  });
  if (!confirmed) return;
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
  <div class="mb-8">
    <div class="mb-4">
      <h1 class="m-0 mb-1 text-3xl font-bold text-[var(--clubhouse-ink)]">Admin Dashboard</h1>
      <p class="m-0 text-sm text-[var(--clubhouse-muted)]">
        Manage System Admin access and active golfer accounts. Per-group Scorer roles are managed inside each group.
      </p>
    </div>

    <div class="card-augusta">
      <div class="card-augusta-header">
        <span class="flex items-center gap-2">
          <Users class="h-4 w-4 text-[var(--augusta-text)]" />
          <span>All Golfers ({{ golfers.length }})</span>
        </span>
        <label class="flex cursor-pointer items-center gap-2 font-sans text-sm font-normal text-[var(--clubhouse-muted)]">
          <input
            v-model="includeDeleted"
            type="checkbox"
            class="h-4 w-4 accent-[var(--augusta-green)]"
            @change="loadGolfers"
          />
          <span>Show deactivated</span>
        </label>
      </div>

      <div class="card-augusta-body">
        <form class="mb-4 flex gap-2" @submit.prevent="loadGolfers">
          <input
            v-model="searchTerm"
            type="text"
            class="input-augusta flex-1"
            placeholder="Search golfers by name or email..."
          />
          <button type="submit" class="btn-augusta-outline">
            Search
          </button>
        </form>

        <div v-if="error" class="alert-augusta-danger mb-4">{{ error }}</div>

        <div v-if="isLoading" class="flex justify-center py-10">
          <span class="spinner-augusta" role="status"></span>
        </div>

        <div v-else-if="golfers.length === 0" class="rounded-lg border border-[var(--clubhouse-border)] py-8 text-center text-[var(--clubhouse-muted)]">
          No golfers match your filter.
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table-augusta">
            <thead>
              <tr>
                <th>Golfer</th>
                <th>Auth0 Linked</th>
                <th class="text-center">Groups / Scorer</th>
                <th class="text-center">Role</th>
                <th class="text-center">Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="g in golfers" :key="g.id" :class="{ 'bg-[var(--clubhouse-surface-muted)] text-[var(--clubhouse-muted)]': g.isDeleted }">
                <td>
                  <div class="font-semibold">{{ g.fullName }}</div>
                  <div class="text-xs text-[var(--clubhouse-muted)]">{{ g.email || 'No email' }}</div>
                </td>
                <td>
                  <span v-if="g.auth0UserId">Linked</span>
                  <span v-else class="text-[var(--clubhouse-muted)]">Pending signup</span>
                </td>
                <td class="text-center tabular-nums">
                  <span>{{ g.groupCount }}</span>
                  <span v-if="g.scorerGroupCount > 0" class="ml-1 text-xs text-[var(--clubhouse-muted)]">
                    ({{ g.scorerGroupCount }} scorer)
                  </span>
                </td>
                <td class="text-center">
                  <span v-if="g.isSystemAdmin" class="font-semibold text-[var(--augusta-text)]">Admin</span>
                  <span v-else class="text-[var(--clubhouse-muted)]">User</span>
                </td>
                <td class="text-center">
                  <span v-if="g.isDeleted" class="text-[var(--clubhouse-danger-text)]">Deactivated</span>
                  <span v-else class="text-[var(--clubhouse-success-text)]">Active</span>
                </td>
                <td class="text-right">
                  <div class="inline-flex gap-2">
                    <button
                      v-if="!g.isDeleted"
                      type="button"
                      class="btn-augusta-sm"
                      :class="g.isSystemAdmin ? 'btn-augusta-secondary' : 'btn-augusta-outline'"
                      :disabled="busyId === g.id || g.id === currentUser.profile?.id"
                      :title="g.id === currentUser.profile?.id ? 'You cannot demote yourself' : ''"
                      @click="toggleAdmin(g)"
                    >
                      {{ g.isSystemAdmin ? 'Remove Admin' : 'Make Admin' }}
                    </button>

                    <button
                      v-if="!g.isDeleted"
                      type="button"
                      class="btn-augusta-danger-outline btn-augusta-sm"
                      :disabled="busyId === g.id || g.id === currentUser.profile?.id"
                      @click="deactivate(g)"
                    >
                      Deactivate
                    </button>

                    <button
                      v-else
                      type="button"
                      class="btn-augusta btn-augusta-sm"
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

    <ConfirmDialog ref="confirmDialogRef" />
  </div>
</template>
