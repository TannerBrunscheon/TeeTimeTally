<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { GetRoundByIdResponse, TeamHoleScoreRequest } from '@/models/round';

const props = withDefaults(
  defineProps<{
    round: GetRoundByIdResponse;
    readonly?: boolean;
    isSaving?: boolean;
    saveStatus?: string | null;
  }>(),
  { readonly: false, isSaving: false, saveStatus: null },
);

const emit = defineEmits<{
  (e: 'update-scores', payload: TeamHoleScoreRequest[]): void;
  (e: 'update-ties', ties: Set<string>): void;
}>();

const localScores = ref<Record<string, Record<number, number | null>>>({});
const dirtyScores = ref<Record<string, Record<number, number>>>({});

const isDirty = computed(() => Object.keys(dirtyScores.value).length > 0);

const teamScores = computed(() => {
  const scores: Record<string, { front: number; back: number; total: number }> = {};
  for (const team of props.round.teams) {
    let front = 0;
    let back = 0;
    for (let i = 1; i <= 9; i++) front += localScores.value[team.teamId]?.[i] ?? 0;
    for (let i = 10; i <= 18; i++) back += localScores.value[team.teamId]?.[i] ?? 0;
    scores[team.teamId] = { front, back, total: front + back };
  }
  return scores;
});

const tiedTeamIds = computed(() => {
  if (props.round.status !== 'Completed' && props.round.status !== 'Finalized') {
    return new Set<string>();
  }
  const positiveTotals = Object.values(teamScores.value)
    .map((s) => s.total)
    .filter((t) => t > 0);
  if (positiveTotals.length === 0) return new Set<string>();

  const minScore = Math.min(...positiveTotals);
  const tied = Object.entries(teamScores.value)
    .filter(([, s]) => s.total === minScore)
    .map(([teamId]) => teamId);
  return tied.length > 1 ? new Set(tied) : new Set<string>();
});

const getScore = (teamId: string, holeNumber: number) => localScores.value[teamId]?.[holeNumber];

function clearDirtyScore(teamId: string, holeNumber: number) {
  if (!dirtyScores.value[teamId]?.[holeNumber]) return;
  delete dirtyScores.value[teamId][holeNumber];
  if (Object.keys(dirtyScores.value[teamId]).length === 0) {
    delete dirtyScores.value[teamId];
  }
}

function onScoreInput(teamId: string, holeNumber: number, event: Event) {
  if (props.readonly) return;
  const input = event.target as HTMLInputElement;
  const originalScore = props.round.scores.find((s) => s.teamId === teamId && s.holeNumber === holeNumber)?.score;
  const value = input.value;

  if (value === '') {
    localScores.value[teamId][holeNumber] = null;
    clearDirtyScore(teamId, holeNumber);
    return;
  }

  const score = parseInt(value, 10);
  if (!Number.isNaN(score) && score > 0) {
    localScores.value[teamId][holeNumber] = score;
    if (score !== originalScore) {
      if (!dirtyScores.value[teamId]) dirtyScores.value[teamId] = {};
      dirtyScores.value[teamId][holeNumber] = score;
    } else {
      clearDirtyScore(teamId, holeNumber);
    }
  }
}

function saveAllChanges() {
  if (!isDirty.value) return;
  const payload: TeamHoleScoreRequest[] = [];
  for (const teamId in dirtyScores.value) {
    for (const holeNumberStr in dirtyScores.value[teamId]) {
      payload.push({
        teamId,
        holeNumber: parseInt(holeNumberStr, 10),
        score: dirtyScores.value[teamId][Number(holeNumberStr)],
      });
    }
  }
  emit('update-scores', payload);
}

function markAsPristine() {
  dirtyScores.value = {};
}

watch(
  () => props.round,
  (newRound) => {
    const scoresMap: Record<string, Record<number, number | null>> = {};
    for (const team of newRound.teams ?? []) {
      scoresMap[team.teamId] = {};
    }
    for (const score of newRound.scores ?? []) {
      if (!scoresMap[score.teamId]) scoresMap[score.teamId] = {};
      scoresMap[score.teamId][score.holeNumber] = score.score;
    }
    localScores.value = scoresMap;
    markAsPristine();
  },
  { immediate: true, deep: true },
);

watch(tiedTeamIds, (newTies) => emit('update-ties', newTies), { immediate: true });

defineExpose({ isDirty, saveAllChanges, markAsPristine });
</script>

<template>
  <div class="card shadow-sm">
    <div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
      <span><i class="bi bi-grid-3x3-gap-fill me-2"></i>Scorecard</span>
      <div v-if="!readonly" class="d-flex align-items-center gap-2">
        <template v-if="isDirty">
          <span class="small opacity-90 d-none d-sm-inline">Unsaved changes</span>
          <button
            type="button"
            class="btn btn-gold btn-sm px-3"
            :disabled="isSaving"
            @click="saveAllChanges"
          >
            <span v-if="isSaving" class="spinner-border spinner-border-sm me-1"></span>
            Save Scores
          </button>
        </template>
        <span v-else-if="saveStatus" class="small opacity-90">
          <i class="bi bi-check-circle-fill me-1"></i>{{ saveStatus }}
        </span>
      </div>
    </div>
    <div class="card-body p-0 table-responsive">
      <table
        class="table table-bordered table-hover text-center align-middle tabular-nums mb-0"
        @keydown.enter.prevent="saveAllChanges"
      >
        <thead>
          <tr>
            <th class="text-start sticky-col">Team</th>
            <th v-for="n in 9" :key="n">{{ n }}</th>
            <th class="subtotal-col">Out</th>
            <th v-for="n in 9" :key="n + 9">{{ n + 9 }}</th>
            <th class="subtotal-col">In</th>
            <th class="total-col">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(team, teamIndex) in round.teams" :key="team.teamId">
            <td class="text-start sticky-col bg-white">
              <div class="fw-bold text-primary">{{ team.teamNameOrNumber }}</div>
              <small class="text-muted">{{ team.members.map((m) => m.fullName).join(', ') }}</small>
            </td>
            <td v-for="holeNumber in 9" :key="`f-${holeNumber}`" class="p-1">
              <input
                type="number"
                inputmode="numeric"
                class="form-control form-control-sm text-center score-input"
                :value="getScore(team.teamId, holeNumber)"
                :readonly="readonly"
                :tabindex="teamIndex * 18 + holeNumber"
                min="1"
                @input="onScoreInput(team.teamId, holeNumber, $event)"
              />
            </td>
            <td class="subtotal-col fw-bold">{{ teamScores[team.teamId]?.front || 0 }}</td>
            <td v-for="holeNumber in 9" :key="`b-${holeNumber}`" class="p-1">
              <input
                type="number"
                inputmode="numeric"
                class="form-control form-control-sm text-center score-input"
                :value="getScore(team.teamId, holeNumber + 9)"
                :readonly="readonly"
                :tabindex="teamIndex * 18 + holeNumber + 9"
                min="1"
                @input="onScoreInput(team.teamId, holeNumber + 9, $event)"
              />
            </td>
            <td class="subtotal-col fw-bold">{{ teamScores[team.teamId]?.back || 0 }}</td>
            <td
              class="total-col fw-bold"
              :class="{ 'bg-warning text-dark': tiedTeamIds.has(team.teamId) }"
            >
              {{ teamScores[team.teamId]?.total || 0 }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
th, td {
  min-width: 52px;
}
.sticky-col {
  position: sticky;
  left: 0;
  z-index: 2;
  min-width: 175px;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.05);
}
.subtotal-col {
  background-color: var(--augusta-sage) !important;
  color: var(--augusta-pine);
}
.total-col {
  background-color: var(--augusta-green) !important;
  color: var(--masters-gold);
}
.score-input {
  min-width: 44px;
  padding: 0.25rem;
  -moz-appearance: textfield;
}
.score-input::-webkit-outer-spin-button,
.score-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
