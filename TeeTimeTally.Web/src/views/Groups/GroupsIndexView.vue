<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { Eye, PlusCircle, Trash2 } from '@lucide/vue';
import { useCurrentUserStore } from '@/stores/currentUser';
import * as groupsApi from '@/api/groups';
import { getErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import type { Group } from '@/models';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const currentUser = useCurrentUserStore();
const router = useRouter();
const confirmDialogRef = ref<InstanceType<typeof ConfirmDialog> | null>(null);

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
  const confirmed = await confirmDialogRef.value?.ask({
    title: 'Delete Group',
    message: `Delete "${group.name}"? This action cannot be undone.`,
    confirmLabel: 'Delete',
    destructive: true,
  });
  if (!confirmed) return;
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
  <div class="mb-8">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
      <h1 class="m-0 text-3xl font-bold text-[var(--clubhouse-ink)]">Your Groups</h1>
      <button
        type="button"
        class="btn-augusta rounded-full px-5"
        @click="router.push({ name: 'create-group' })"
      >
        <PlusCircle class="h-4 w-4" />
        <span>New Group</span>
      </button>
    </div>

    <div v-if="isLoading" class="flex justify-center py-10">
      <span class="spinner-augusta" role="status"></span>
    </div>

    <div v-else-if="error" class="alert-augusta-danger">{{ error }}</div>

    <div v-else-if="groups.length === 0" class="card-augusta py-10 text-center">
      <p class="mb-3 text-slate-600">You are not in any golf groups yet.</p>
      <button
        type="button"
        class="btn-augusta btn-augusta-sm rounded-full px-4"
        @click="router.push({ name: 'create-group' })"
      >
        Create Your First Group
      </button>
    </div>

    <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div v-for="group in groups" :key="group.id" class="card-augusta transition-all hover:-translate-y-0.5 hover:shadow-md">
        <div class="card-augusta-body flex h-full flex-col justify-between">
          <RouterLink
            :to="{ name: 'group-detail', params: { groupId: group.id } }"
            class="block text-inherit no-underline"
          >
            <div class="mb-2 flex items-start justify-between gap-2">
              <h2 class="m-0 text-xl font-semibold text-[var(--augusta-green)]">{{ group.name }}</h2>
              <span v-if="currentUser.isScorerFor(group.id)" class="text-xs font-medium text-slate-500">
                {{ currentUser.isAdmin ? 'Admin' : 'Scorer' }}
              </span>
            </div>
            <p class="m-0 mb-2 text-sm text-slate-600">
              <span v-if="group.activeFinancialConfiguration" class="tabular-nums">
                Buy-in: {{ formatCurrency(group.activeFinancialConfiguration.buyInAmount) }}
              </span>
              <span v-else>Financials not configured</span>
              &middot; Created {{ formatDate(group.createdAt) }}
            </p>
          </RouterLink>

          <div class="mt-4 flex justify-end gap-2 border-t border-[var(--clubhouse-border)] pt-3">
            <button
              type="button"
              class="btn-augusta-outline btn-augusta-sm rounded-full px-3"
              @click="router.push({ name: 'group-detail', params: { groupId: group.id } })"
            >
              <Eye class="h-3.5 w-3.5" />
              <span>Open</span>
            </button>
            <button
              v-if="currentUser.isAdmin"
              type="button"
              class="btn-augusta-danger-outline btn-augusta-sm rounded-full px-3"
              :disabled="deletingId === group.id"
              @click="handleDeleteGroup(group)"
            >
              <Trash2 class="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <ConfirmDialog ref="confirmDialogRef" />
  </div>
</template>
