<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { BarChart3, Trophy } from '@lucide/vue';
import * as groupsApi from '@/api/groups';
import { getErrorMessage } from '@/lib/api';

const props = defineProps<{ groupId: string }>();
const router = useRouter();

const years = ref<number[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

async function loadYears() {
  isLoading.value = true;
  error.value = null;
  try {
    years.value = await groupsApi.getGroupReportYears(props.groupId);
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load report years.');
  } finally {
    isLoading.value = false;
  }
}

onMounted(loadYears);
watch(() => props.groupId, loadYears);
</script>

<template>
  <div class="card-augusta mb-5">
    <div class="card-augusta-header">
      <span class="flex items-center gap-2">
        <Trophy class="h-4 w-4" />
        <span>Year-End Reports</span>
      </span>
    </div>
    <div class="card-augusta-body">
      <div v-if="isLoading" class="flex justify-center py-6">
        <span class="spinner-augusta" role="status"></span>
      </div>
      <div v-else-if="error" class="alert-augusta-danger">{{ error }}</div>
      <div v-else-if="years.length === 0" class="py-4 text-center text-sm text-slate-500">
        No finalized rounds yet for year-end reports.
      </div>
      <div v-else class="flex flex-wrap gap-2">
        <button
          v-for="y in years"
          :key="y"
          type="button"
          class="btn-augusta-outline rounded-full px-4"
          @click="router.push({ name: 'group-year-report', params: { groupId: props.groupId, year: y } })"
        >
          <BarChart3 class="h-4 w-4" />
          <span>{{ y }} Season Report</span>
        </button>
      </div>
    </div>
  </div>
</template>
