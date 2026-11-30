<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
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

async function handleBatchScoreUpdate(scoresToSubmit: TeamHoleScoreRequest[]) {
  if (!round.value || scoresToSubmit.length === 0) return;
  isSavingScores.value = true;
  errorMessage.value = null;
  successMessage.value = null;
  try {
    const res = await roundsApi.submitScores(round.value.roundId, { scoresToSubmit });
    const count = res.scoresProcessedSuccessfully ?? scoresToSubmit.length;
    successMessage.value =
      res.roundStatusAfterSubmit === 'Completed'
        ? 'All 18 holes scored — ready to finalize.'
        : `Saved ${count} ${count === 1 ? 'score' : 'scores'}.`;
    round.value = await roundsApi.getRoundById(props.roundId);
    scorecardRef.value?.markAsPristine();
    setTimeout(() => (successMessage.value = null), 3000);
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
  <div class="mb-5">
    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else-if="round">
      <div class="card shadow-sm mb-4">
        <div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
          <h2 class="h4 mb-0">
            {{ round.courseName }} &mdash; {{ formatDate(round.roundDate) }}
          </h2>
          <span :class="getStatusBadgeClass(round.status)">{{ formatStatusText(round.status) }}</span>
        </div>
        <div class="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h5 class="mb-1 text-primary">{{ round.groupName }}</h5>
            <div class="small text-muted tabular-nums">
              {{ round.numPlayers }} Players &middot;
              Total Pot:
              <strong class="text-dark">
                {{ formatCurrency(round.totalPot) }}
              </strong>
              &middot; CTH Hole {{ round.courseCthHoleNumber }}
            </div>
          </div>
          <span v-if="!canScoreThisRound && !isFinalized" class="text-muted small">Read-only</span>
        </div>
      </div>

      <div v-if="errorMessage" class="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3">
        <i class="bi bi-exclamation-triangle-fill"></i>
        <span>{{ errorMessage }}</span>
      </div>

      <div
        v-if="isDirty && canEditScores"
        class="card shadow-sm sticky-top mb-4"
        style="top: 0.75rem; z-index: 1020; border-left: 4px solid var(--masters-gold-deep);"
      >
        <div class="card-body py-2 px-3 d-flex justify-content-between align-items-center gap-2">
          <span class="small fw-semibold">
            <i class="bi bi-pencil-square me-2 text-primary"></i>Unsaved scorecard changes
          </span>
          <button
            class="btn btn-primary btn-sm rounded-pill px-4"
            :disabled="isSavingScores"
            @click="scorecardRef?.saveAllChanges()"
          >
            <span v-if="isSavingScores" class="spinner-border spinner-border-sm me-1"></span>
            Save Scores
          </button>
        </div>
      </div>
      <div
        v-else-if="successMessage"
        class="card shadow-sm mb-4"
        style="border-left: 4px solid var(--augusta-green);"
      >
        <div class="card-body py-2 px-3 d-flex justify-content-between align-items-center gap-2">
          <span class="small fw-semibold text-primary">
            <i class="bi bi-check-circle-fill me-2"></i>{{ successMessage }}
          </span>
          <button type="button" class="btn-close btn-sm" aria-label="Dismiss" @click="successMessage = null"></button>
        </div>
      </div>

      <FinalizationControls
        v-if="canFinalize"
        :round="round"
        :tied-team-ids="tiedTeamIds"
        :disabled="isFinalizing"
        class="mb-4"
        @finalize-round="handleFinalize"
      />

      <PayoutSummary v-if="isFinalized" :round="round" class="mb-4" />

      <Scorecard
        ref="scorecardRef"
        :round="round"
        :readonly="!canEditScores"
        @update-scores="handleBatchScoreUpdate"
        @update-ties="(ties) => (tiedTeamIds = ties)"
      />
    </div>

    <div v-else class="alert alert-danger">{{ errorMessage || 'Round not found.' }}</div>
  </div>
</template>
