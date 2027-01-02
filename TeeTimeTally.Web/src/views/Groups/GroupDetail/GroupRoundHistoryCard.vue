<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Clock } from '@lucide/vue';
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
  <div class="card-augusta mb-5">
    <div class="card-augusta-header">
      <span class="flex items-center gap-2">
        <Clock class="h-4 w-4 text-[var(--augusta-text)]" />
        <span>Round History</span>
      </span>
      <span v-if="rounds.length > 0" class="font-sans text-xs font-normal text-[var(--clubhouse-muted)] tabular-nums">{{ rounds.length }} total</span>
    </div>
    <div class="card-augusta-body">
      <div v-if="isLoading" class="flex justify-center py-6">
        <span class="spinner-augusta" role="status"></span>
      </div>
      <div v-else-if="error" class="alert-augusta-danger">{{ error }}</div>
      <div v-else-if="rounds.length === 0" class="py-4 text-center text-sm text-[var(--clubhouse-muted)]">
        No rounds played in this group yet.
      </div>
      <div v-else>
        <div class="overflow-x-auto">
          <table class="table-augusta tabular-nums">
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
                tabindex="0"
                class="cursor-pointer"
                @click="router.push({ name: 'round-overview', params: { roundId: round.roundId } })"
                @keydown.enter.prevent="router.push({ name: 'round-overview', params: { roundId: round.roundId } })"
              >
                <td>{{ formatDate(round.roundDate) }}</td>
                <td class="font-medium">{{ round.courseName }}</td>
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
