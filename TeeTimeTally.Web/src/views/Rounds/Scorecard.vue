<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { CheckCircle2, Grid3x3 } from '@lucide/vue';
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
  <div class="card-augusta">
    <div class="card-augusta-header flex-wrap">
      <span class="flex items-center gap-2">
        <Grid3x3 class="h-4 w-4" />
        <span>Scorecard</span>
      </span>
      <div v-if="!readonly" class="flex items-center gap-2">
        <template v-if="isDirty">
          <span class="hidden text-xs font-normal text-white/90 sm:inline">Unsaved changes</span>
          <button
            type="button"
            class="btn-gold btn-augusta-sm px-3"
            :disabled="isSaving"
            @click="saveAllChanges"
          >
            <span v-if="isSaving" class="spinner-augusta spinner-augusta-sm"></span>
            <span>Save Scores</span>
          </button>
        </template>
        <span v-else-if="saveStatus" class="flex items-center gap-1 text-xs font-normal text-white/95">
          <CheckCircle2 class="h-3.5 w-3.5" />
          <span>{{ saveStatus }}</span>
        </span>
      </div>
    </div>

    <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Round scorecard">
      <table
        class="scorecard-table w-full border-collapse text-center text-sm tabular-nums"
        @keydown.enter.prevent="saveAllChanges"
      >
        <thead>
          <tr>
            <th class="sticky-col text-left">Team</th>
            <th v-for="n in 9" :key="n">{{ n }}</th>
            <th class="subtotal-col">Out</th>
            <th v-for="n in 9" :key="n + 9">{{ n + 9 }}</th>
            <th class="subtotal-col">In</th>
            <th class="total-col">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="team in round.teams" :key="team.teamId">
            <td class="sticky-col bg-white text-left">
              <div class="font-bold text-[var(--augusta-green)]">{{ team.teamNameOrNumber }}</div>
              <small class="text-xs text-slate-500">{{ team.members.map((m) => m.fullName).join(', ') }}</small>
            </td>
            <td v-for="holeNumber in 9" :key="`f-${holeNumber}`" class="p-1">
              <input
                type="number"
                inputmode="numeric"
                class="score-input"
                :aria-label="`${team.teamNameOrNumber}, hole ${holeNumber}`"
                :value="getScore(team.teamId, holeNumber)"
                :readonly="readonly"
                min="1"
                @input="onScoreInput(team.teamId, holeNumber, $event)"
              />
            </td>
            <td class="subtotal-col font-bold">{{ teamScores[team.teamId]?.front || 0 }}</td>
            <td v-for="holeNumber in 9" :key="`b-${holeNumber}`" class="p-1">
              <input
                type="number"
                inputmode="numeric"
                class="score-input"
                :aria-label="`${team.teamNameOrNumber}, hole ${holeNumber + 9}`"
                :value="getScore(team.teamId, holeNumber + 9)"
                :readonly="readonly"
                min="1"
                @input="onScoreInput(team.teamId, holeNumber + 9, $event)"
              />
            </td>
            <td class="subtotal-col font-bold">{{ teamScores[team.teamId]?.back || 0 }}</td>
            <td
              class="total-col font-bold"
              :class="{ 'bg-[var(--masters-gold)]! text-[var(--clubhouse-ink)]!': tiedTeamIds.has(team.teamId) }"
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
.scorecard-table th,
.scorecard-table td {
  min-width: 52px;
  border: 1px solid var(--clubhouse-border);
  padding: 0.45rem 0.35rem;
}
.scorecard-table thead th {
  background-color: var(--augusta-sage);
  color: var(--augusta-pine);
  border-bottom: 2px solid var(--augusta-green);
  font-weight: 600;
}
.scorecard-table tbody tr:hover td:not(.sticky-col):not(.subtotal-col):not(.total-col) {
  background-color: rgba(232, 241, 236, 0.35);
}
.sticky-col {
  position: sticky;
  left: 0;
  z-index: 2;
  min-width: 175px;
  padding-inline: 0.75rem !important;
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
  width: 100%;
  min-width: 44px;
  padding: 0.25rem;
  text-align: center;
  border: 1px solid var(--clubhouse-border);
  border-radius: 0.375rem;
  background-color: #ffffff;
  color: var(--clubhouse-ink);
  -moz-appearance: textfield;
}
.score-input:focus {
  outline: none;
  border-color: var(--augusta-green);
  box-shadow: 0 0 0 2px rgba(0, 103, 71, 0.2);
}
.score-input[readonly] {
  background-color: #f8fafc;
}
.score-input::-webkit-outer-spin-button,
.score-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
