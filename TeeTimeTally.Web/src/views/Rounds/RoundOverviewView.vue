<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import { AlertTriangle } from '@lucide/vue';
import * as roundsApi from '@/api/rounds';
import { useCurrentUserStore } from '@/stores/currentUser';
import { useStatusBadges } from '@/composables/useStatusBadges';
import { ApiError, getErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import type { GetRoundByIdResponse, TeamHoleScoreRequest } from '@/models';
import Scorecard from '@/views/Rounds/Scorecard.vue';
import FinalizationControls from '@/views/Rounds/FinalizationControls.vue';
import PayoutSummary from '@/views/Rounds/PayoutSummary.vue';

const props = defineProps<{ roundId: string }>();

const currentUser = useCurrentUserStore();
const { getStatusBadgeClass, formatStatusText } = useStatusBadges();

const round = ref<GetRoundByIdResponse | null>(null);
const scorecardRef = ref<InstanceType<typeof Scorecard> | null>(null);

const isLoading = ref(true);
const isSavingScores = ref(false);
const isFinalizing = ref(false);
const errorMessage = ref<string | null>(null);
const successMessage = ref<string | null>(null);
const tiedTeamIds = ref<Set<string>>(new Set());

const isDirty = computed(() => scorecardRef.value?.isDirty || false);
const canScoreThisRound = computed(() => currentUser.isScorerFor(round.value?.groupId));

const canEditScores = computed(
  () =>
    canScoreThisRound.value &&
    (round.value?.status === 'SetupComplete' ||
      round.value?.status === 'InProgress' ||
      round.value?.status === 'Completed'),
);

const canFinalize = computed(() => canScoreThisRound.value && round.value?.status === 'Completed');
const isFinalized = computed(() => round.value?.status === 'Finalized');

async function loadRound() {
  isLoading.value = true;
  errorMessage.value = null;
  try {
    round.value = await roundsApi.getRoundById(props.roundId);
  } catch (err) {
    errorMessage.value = getErrorMessage(err, `Failed to load round ${props.roundId}.`);
    round.value = null;
  } finally {
    isLoading.value = false;
  }
}

let successTimeoutId: ReturnType<typeof setTimeout> | null = null;

onUnmounted(() => {
  if (successTimeoutId !== null) {
    clearTimeout(successTimeoutId);
  }
});

async function handleBatchScoreUpdate(scoresToSubmit: TeamHoleScoreRequest[]) {
  if (!round.value || scoresToSubmit.length === 0) return;
  isSavingScores.value = true;
  errorMessage.value = null;
  successMessage.value = null;
  if (successTimeoutId !== null) {
    clearTimeout(successTimeoutId);
    successTimeoutId = null;
  }
  try {
    const res = await roundsApi.submitScores(round.value.roundId, { scoresToSubmit });
    const count = res.scoresProcessedSuccessfully ?? scoresToSubmit.length;
    successMessage.value =
      res.roundStatusAfterSubmit === 'Completed'
        ? 'All 18 holes scored — ready to finalize.'
        : `Saved ${count} ${count === 1 ? 'score' : 'scores'}.`;
    round.value = await roundsApi.getRoundById(props.roundId);
    scorecardRef.value?.markAsPristine();
    successTimeoutId = setTimeout(() => {
      successMessage.value = null;
      successTimeoutId = null;
    }, 3000);
  } catch (err) {
    errorMessage.value = getErrorMessage(err, 'Failed to save scores.');
  } finally {
    isSavingScores.value = false;
  }
}

async function handleFinalize(payload: { cthWinnerGolferId: string; overallWinnerTeamIdOverride?: string }) {
  if (!round.value) return;
  isFinalizing.value = true;
  errorMessage.value = null;
  try {
    await roundsApi.completeRound(round.value.roundId, payload);
    round.value = await roundsApi.getRoundById(props.roundId);
  } catch (err) {
    if (err instanceof ApiError && err.status === 409) {
      errorMessage.value = 'Tie for overall winner detected. Please select a winning team to break the tie.';
    } else {
      errorMessage.value = getErrorMessage(err, 'Failed to finalize round.');
    }
  } finally {
    isFinalizing.value = false;
  }
}

onMounted(loadRound);
watch(() => props.roundId, loadRound);
</script>

<template>
  <div class="mb-8">
    <div v-if="isLoading" class="flex justify-center py-10">
      <span class="spinner-augusta" role="status"></span>
    </div>

    <div v-else-if="round">
      <div class="card-augusta mb-5">
        <div class="card-augusta-header flex-wrap py-3.5">
          <h1 class="m-0 text-xl font-bold text-[var(--clubhouse-ink)] md:text-2xl">
            {{ round.courseName }} &mdash; {{ formatDate(round.roundDate) }}
          </h1>
          <span :class="getStatusBadgeClass(round.status)">{{ formatStatusText(round.status) }}</span>
        </div>
        <div class="card-augusta-body flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="m-0 mb-1 text-lg font-semibold text-[var(--augusta-text)]">{{ round.groupName }}</h2>
            <div class="text-sm text-[var(--clubhouse-muted)] tabular-nums">
              {{ round.numPlayers }} Players &middot;
              Total Pot:
              <strong class="text-[var(--clubhouse-ink)]">{{ formatCurrency(round.totalPot) }}</strong>
              &middot; CTH Hole {{ round.courseCthHoleNumber }}
            </div>
          </div>
          <span v-if="!canScoreThisRound && !isFinalized" class="text-xs font-medium text-[var(--clubhouse-muted)]">Read-only</span>
        </div>
      </div>

      <div v-if="errorMessage" class="alert-augusta-danger mb-4 flex items-center gap-2 py-2.5">
        <AlertTriangle class="h-4 w-4 shrink-0" />
        <span>{{ errorMessage }}</span>
      </div>

      <FinalizationControls
        v-if="canFinalize"
        :round="round"
        :tied-team-ids="tiedTeamIds"
        :disabled="isFinalizing"
        class="mb-5"
        @finalize-round="handleFinalize"
      />

      <PayoutSummary v-if="isFinalized" :round="round" class="mb-5" />

      <Scorecard
        ref="scorecardRef"
        :round="round"
        :readonly="!canEditScores"
        :is-saving="isSavingScores"
        :save-status="successMessage"
        @update-scores="handleBatchScoreUpdate"
        @update-ties="(ties) => (tiedTeamIds = ties)"
      />
    </div>

    <div v-else class="alert-augusta-danger">{{ errorMessage || 'Round not found.' }}</div>
  </div>
</template>
