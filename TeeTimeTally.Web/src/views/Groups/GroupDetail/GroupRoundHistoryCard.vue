<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import * as roundsApi from '@/api/rounds';
import { useStatusBadges } from '@/composables/useStatusBadges';
import { usePagination } from '@/composables/usePagination';
import { getErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import type { RoundHistoryItem } from '@/models';
import PaginationFooter from '@/components/PaginationFooter.vue';

const props = defineProps<{ groupId: string }>();
const router = useRouter();
const { getStatusBadgeClass, formatStatusText } = useStatusBadges();

const rounds = ref<RoundHistoryItem[]>([]);
const isLoading = ref(false);
const error = ref<string | null>(null);

const {
  currentPage,
  totalItems,
  totalPages,
  pagedItems: pagedRounds,
  rangeStart,
  rangeEnd,
} = usePagination(rounds, 10);

async function loadHistory() {
  isLoading.value = true;
  error.value = null;
  try {
    const res = await roundsApi.getGroupRoundHistory(props.groupId);
    rounds.value = res.rounds;
    currentPage.value = 1;
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load round history.');
  } finally {
    isLoading.value = false;
  }
}

onMounted(loadHistory);
watch(() => props.groupId, loadHistory);
</script>

<template>
  <div class="card shadow-sm mb-4">
    <div class="card-header d-flex justify-content-between align-items-center">
      <span><i class="bi bi-clock-history me-2"></i>Round History</span>
      <span v-if="rounds.length > 0" class="small opacity-75 tabular-nums">{{ rounds.length }} total</span>
    </div>
    <div class="card-body">
      <div v-if="isLoading" class="text-center py-3">
        <div class="spinner-border text-primary" role="status"></div>
      </div>
      <div v-else-if="error" class="alert alert-danger mb-0">{{ error }}</div>
      <div v-else-if="rounds.length === 0" class="text-muted text-center py-2">
        No rounds played in this group yet.
      </div>
      <div v-else>
        <div class="table-responsive">
          <table class="table table-hover align-middle tabular-nums mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Course</th>
                <th>Players</th>
                <th>Pot</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="round in pagedRounds"
                :key="round.roundId"
                role="button"
                @click="router.push({ name: 'round-overview', params: { roundId: round.roundId } })"
              >
                <td>{{ formatDate(round.roundDate) }}</td>
                <td class="fw-medium">{{ round.courseName }}</td>
                <td>{{ round.numPlayers }}</td>
                <td>{{ formatCurrency(round.totalPot) }}</td>
                <td>
                  <span :class="getStatusBadgeClass(round.status)">{{ formatStatusText(round.status) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PaginationFooter
          v-model:current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          :range-start="rangeStart"
          :range-end="rangeEnd"
        />
      </div>
    </div>
  </div>
</template>
