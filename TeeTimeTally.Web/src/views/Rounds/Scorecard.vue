<script setup lang="ts">
import { ref, toRef, watch } from 'vue';
import { CheckCircle2, Grid3x3, Trophy } from '@lucide/vue';
import { useScorecard } from '@/composables/useScorecard';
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
const {
  isDirty,
  teamScores,
  tiedTeamIds,
  soloLeaderTeamId,
  getScore,
  isHoleDirty,
  isSkinWinner,
  updateScore,
  buildDirtyPayload,
  markAsPristine,
} = useScorecard(toRef(props, 'round'), toRef(props, 'readonly'));

function onScoreKeydown(teamIndex: number, holeNumber: number, event: KeyboardEvent) {
  let nextTeam = teamIndex;
  let nextHole = holeNumber;

  if (event.key === 'ArrowRight') nextHole = Math.min(18, holeNumber + 1);
  else if (event.key === 'ArrowLeft') nextHole = Math.max(1, holeNumber - 1);
  else if (event.key === 'ArrowDown') nextTeam = Math.min(props.round.teams.length - 1, teamIndex + 1);
  else if (event.key === 'ArrowUp') nextTeam = Math.max(0, teamIndex - 1);
  else return;

  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
  }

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

function onScoreInput(teamId: string, holeNumber: number, event: Event) {
  updateScore(teamId, holeNumber, (event.target as HTMLInputElement).value);
}

function saveAllChanges() {
  if (!isDirty.value) return;
  emit('update-scores', buildDirtyPayload());
}

watch(tiedTeamIds, (newTies) => emit('update-ties', newTies), { immediate: true });

defineExpose({ isDirty, saveAllChanges, markAsPristine });
</script>

<template>
  <div class="card-augusta">
    <div class="card-augusta-header flex-wrap">
      <span class="flex items-center gap-2">
        <Grid3x3 class="h-4 w-4 text-[var(--augusta-text)]" />
        <span>Scorecard</span>
      </span>
      <div v-if="!readonly" class="flex items-center gap-2 font-sans">
        <template v-if="isDirty">
          <span class="hidden text-xs font-normal text-[var(--clubhouse-muted)] sm:inline">Unsaved changes</span>
          <button
            type="button"
            class="btn-augusta btn-augusta-sm px-3"
            :disabled="isSaving"
            @click="saveAllChanges"
          >
            <span v-if="isSaving" class="spinner-augusta spinner-augusta-sm"></span>
            <span>Save Scores</span>
          </button>
        </template>
        <span v-else-if="saveStatus" class="flex items-center gap-1 text-xs font-normal text-[var(--clubhouse-success-text)]">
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
            <td class="sticky-col text-left" style="background-color: var(--clubhouse-surface);">
              <div class="font-bold text-[var(--augusta-text)]">{{ team.teamNameOrNumber }}</div>
              <small class="text-xs text-[var(--clubhouse-muted)]">{{ team.members.map((m) => m.fullName).join(', ') }}</small>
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
  color: var(--augusta-pine-text);
  border-bottom: 2px solid var(--augusta-green);
  font-weight: 600;
}
.scorecard-table tbody tr:hover td:not(.sticky-col):not(.subtotal-col):not(.total-col) {
  background-color: var(--clubhouse-hover-row);
}
.sticky-col {
  position: sticky;
  left: 0;
  z-index: 2;
  min-width: 155px;
  padding-inline: 0.65rem !important;
  text-align: left;
  box-shadow: 2px 0 4px rgba(0, 0, 0, 0.08);
}
.subtotal-col {
  min-width: 48px;
  padding-inline: 0.45rem;
  border-inline: 2px solid color-mix(in srgb, var(--augusta-green) 35%, var(--clubhouse-border));
  background-color: var(--augusta-sage);
  color: var(--augusta-pine-text);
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
  box-shadow: -2px 0 4px rgba(0, 0, 0, 0.14);
}
.scorecard-table thead th.total-col {
  background-color: var(--augusta-green);
  color: var(--masters-gold);
  font-size: 0.875rem;
}
.scorecard-table td.total-col.total-col-tied {
  background-color: var(--masters-gold);
  color: #1b2a22;
}
.skin-winner-cell {
  background-color: light-dark(rgba(242, 199, 92, 0.22), rgba(242, 199, 92, 0.18));
}
.score-input-dirty {
  border-color: var(--masters-gold-deep);
  background-color: light-dark(#fffdf5, #2b2412);
  box-shadow: inset 0 0 0 1px var(--masters-gold-deep);
}
.score-input {
  width: 100%;
  min-width: 32px;
  padding: 0.25rem 0.125rem;
  text-align: center;
  border: 1px solid var(--clubhouse-border);
  border-radius: 0.25rem;
  background-color: var(--clubhouse-surface);
  color: var(--clubhouse-ink);
  -moz-appearance: textfield;
}
.score-input:focus {
  outline: none;
  border-color: var(--augusta-text);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--augusta-green) 28%, transparent);
}
.score-input[readonly] {
  background-color: var(--clubhouse-surface-muted);
}
.score-input::-webkit-outer-spin-button,
.score-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>
