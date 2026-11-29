<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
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
  <div class="card shadow-sm mb-4">
    <div class="card-header">
      <i class="bi bi-trophy me-2"></i>Year-End Reports
    </div>
    <div class="card-body">
      <div v-if="isLoading" class="text-center py-3">
        <div class="spinner-border text-primary" role="status"></div>
      </div>
      <div v-else-if="error" class="alert alert-danger mb-0">{{ error }}</div>
      <div v-else-if="years.length === 0" class="text-muted text-center py-2">
        No finalized rounds yet for year-end reports.
      </div>
      <div v-else class="d-flex flex-wrap gap-2">
        <button
          v-for="y in years"
          :key="y"
          class="btn btn-outline-primary rounded-pill px-4"
          @click="router.push({ name: 'group-year-report', params: { groupId: props.groupId, year: y } })"
        >
          <i class="bi bi-bar-chart-line me-1"></i>{{ y }} Season Report
        </button>
      </div>
    </div>
  </div>
</template>
