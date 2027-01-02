<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { CheckCircle2, Grid3x3, Trophy } from '@lucide/vue';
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

const tableRef = ref<HTMLTableElement | null>(null);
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

const soloLeaderTeamId = computed<string | null>(() => {
  if (props.round.status !== 'Completed' && props.round.status !== 'Finalized') {
    return null;
  }
  const positiveTotals = Object.entries(teamScores.value).filter(([, s]) => s.total > 0);
  if (positiveTotals.length < 2) return null;

  const minScore = Math.min(...positiveTotals.map(([, s]) => s.total));
  const leaders = positiveTotals.filter(([, s]) => s.total === minScore);
  return leaders.length === 1 ? leaders[0][0] : null;
});

const skinWinnerByHole = computed<Record<number, string | null>>(() => {
  const winners: Record<number, string | null> = {};
  if (props.round.teams.length < 2) return winners;

  for (let hole = 1; hole <= 18; hole++) {
    const entries = props.round.teams
      .map((t) => ({ teamId: t.teamId, score: localScores.value[t.teamId]?.[hole] }))
      .filter((e): e is { teamId: string; score: number } => typeof e.score === 'number' && e.score > 0);

    if (entries.length < 2) {
      winners[hole] = null;
      continue;
    }

    const minScore = Math.min(...entries.map((e) => e.score));
    const lowTeams = entries.filter((e) => e.score === minScore);
    winners[hole] = lowTeams.length === 1 ? lowTeams[0].teamId : null;
  }
  return winners;
});

const isHoleDirty = (teamId: string, holeNumber: number) =>
  dirtyScores.value[teamId]?.[holeNumber] !== undefined;

const isSkinWinner = (teamId: string, holeNumber: number) =>
  skinWinnerByHole.value[holeNumber] === teamId;

function onScoreKeydown(teamIndex: number, holeNumber: number, event: KeyboardEvent) {
  let nextTeam = teamIndex;
  let nextHole = holeNumber;

  if (event.key === 'ArrowRight') nextHole = Math.min(18, holeNumber + 1);
  else if (event.key === 'ArrowLeft') nextHole = Math.max(1, holeNumber - 1);
  else if (event.key === 'ArrowDown') nextTeam = Math.min(props.round.teams.length - 1, teamIndex + 1);
  else if (event.key === 'ArrowUp') nextTeam = Math.max(0, teamIndex - 1);
  else return;

  if (nextTeam === teamIndex && nextHole === holeNumber) return;
  event.preventDefault();

  const target = tableRef.value?.querySelector<HTMLInputElement>(
    `input[data-score-cell="${nextTeam}:${nextHole}"]`,
  );
  if (target) {
    target.focus();
    target.select();
  }
}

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
        ref="tableRef"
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
          <tr v-for="(team, teamIndex) in round.teams" :key="team.teamId">
            <td class="sticky-col bg-white text-left">
              <div class="font-bold text-[var(--augusta-green)]">{{ team.teamNameOrNumber }}</div>
              <small class="text-xs text-slate-500">{{ team.members.map((m) => m.fullName).join(', ') }}</small>
            </td>
            <td
              v-for="holeNumber in 9"
              :key="`f-${holeNumber}`"
              class="p-1"
              :class="{ 'skin-winner-cell': isSkinWinner(team.teamId, holeNumber) }"
            >
              <input
                type="number"
                inputmode="numeric"
                class="score-input"
                :class="{ 'score-input-dirty': isHoleDirty(team.teamId, holeNumber) }"
                :data-score-cell="`${teamIndex}:${holeNumber}`"
                :aria-label="`${team.teamNameOrNumber}, hole ${holeNumber}`"
                :value="getScore(team.teamId, holeNumber)"
                :readonly="readonly"
                min="1"
                @input="onScoreInput(team.teamId, holeNumber, $event)"
                @keydown="onScoreKeydown(teamIndex, holeNumber, $event)"
              />
            </td>
            <td class="subtotal-col font-bold">{{ teamScores[team.teamId]?.front || 0 }}</td>
            <td
              v-for="holeNumber in 9"
              :key="`b-${holeNumber}`"
              class="p-1"
              :class="{ 'skin-winner-cell': isSkinWinner(team.teamId, holeNumber + 9) }"
            >
              <input
                type="number"
                inputmode="numeric"
                class="score-input"
                :class="{ 'score-input-dirty': isHoleDirty(team.teamId, holeNumber + 9) }"
                :data-score-cell="`${teamIndex}:${holeNumber + 9}`"
                :aria-label="`${team.teamNameOrNumber}, hole ${holeNumber + 9}`"
                :value="getScore(team.teamId, holeNumber + 9)"
                :readonly="readonly"
                min="1"
                @input="onScoreInput(team.teamId, holeNumber + 9, $event)"
                @keydown="onScoreKeydown(teamIndex, holeNumber + 9, $event)"
              />
            </td>
            <td class="subtotal-col font-bold">{{ teamScores[team.teamId]?.back || 0 }}</td>
            <td
              class="total-col font-bold"
              :class="{ 'total-col-tied': tiedTeamIds.has(team.teamId) }"
            >
              <span class="inline-flex items-center justify-center gap-1">
                <Trophy
                  v-if="soloLeaderTeamId === team.teamId"
                  class="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{{ teamScores[team.teamId]?.total || 0 }}</span>
              </span>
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
  min-width: 40px;
  border: 1px solid var(--clubhouse-border);
  padding: 0.35rem 0.2rem;
  text-align: center;
  vertical-align: middle;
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
  min-width: 155px;
  padding-inline: 0.65rem !important;
  text-align: left;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.05);
}
.subtotal-col {
  min-width: 48px;
  padding-inline: 0.45rem;
  border-inline: 2px solid color-mix(in srgb, var(--augusta-green) 35%, var(--clubhouse-border));
  background-color: var(--augusta-sage);
  color: var(--augusta-pine);
  text-align: center;
  vertical-align: middle;
}
.total-col {
  position: sticky;
  right: 0;
  z-index: 2;
  min-width: 60px;
  padding-inline: 0.5rem;
  border-left: 2px solid var(--augusta-pine);
  background-color: var(--augusta-green);
  color: var(--masters-gold);
  font-size: 0.95rem;
  text-align: center;
  vertical-align: middle;
  box-shadow: -2px 0 4px rgba(0, 0, 0, 0.08);
}
.scorecard-table thead th.total-col {
  background-color: var(--augusta-green);
  color: var(--masters-gold);
  font-size: 0.875rem;
}
.scorecard-table td.total-col.total-col-tied {
  background-color: var(--masters-gold);
  color: var(--clubhouse-ink);
}
.skin-winner-cell {
  background-color: rgba(242, 199, 92, 0.22);
}
.score-input-dirty {
  border-color: var(--masters-gold-deep);
  background-color: #fffdf5;
  box-shadow: inset 0 0 0 1px var(--masters-gold-deep);
}
.score-input {
  width: 100%;
  min-width: 32px;
  padding: 0.25rem 0.125rem;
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
