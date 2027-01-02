<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { Flag } from '@lucide/vue';
import type { GetRoundByIdResponse } from '@/models';

const props = withDefaults(
  defineProps<{
    round: GetRoundByIdResponse;
    tiedTeamIds: Set<string>;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

const emit = defineEmits<{
  (
    e: 'finalize-round',
    payload: { cthWinnerGolferId: string; overallWinnerTeamIdOverride?: string },
  ): void;
}>();

const cthWinnerGolferId = ref('');
const overallWinnerTeamIdOverride = ref('');
const validationMessage = ref<string | null>(null);

const allParticipants = computed(() => props.round.teams.flatMap((team) => team.members));
const tiedTeams = computed(() => props.round.teams.filter((team) => props.tiedTeamIds.has(team.teamId)));
const isTieDetected = computed(() => props.tiedTeamIds.size > 1);

const canFinalize = computed(() => {
  if (props.disabled) return false;
  if (!cthWinnerGolferId.value) return false;
  if (isTieDetected.value && !overallWinnerTeamIdOverride.value) return false;
  return true;
});

function finalize() {
  if (!canFinalize.value) {
    validationMessage.value = 'Please select a CTH winner and resolve any ties before finalizing.';
    return;
  }
  validationMessage.value = null;
  emit('finalize-round', {
    cthWinnerGolferId: cthWinnerGolferId.value,
    overallWinnerTeamIdOverride: isTieDetected.value ? overallWinnerTeamIdOverride.value : undefined,
  });
}

watch(
  () => props.tiedTeamIds,
  () => {
    overallWinnerTeamIdOverride.value = '';
  },
);
</script>

<template>
  <div class="card-augusta">
    <div class="card-augusta-header">
      <span class="flex items-center gap-2">
        <Flag class="h-4 w-4 text-[var(--augusta-text)]" />
        <span>Finalize Round</span>
      </span>
    </div>
    <div class="card-augusta-body">
      <div v-if="validationMessage" class="alert-augusta-warning mb-4 py-2 text-sm">{{ validationMessage }}</div>

      <div class="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
        <div :class="isTieDetected ? 'md:col-span-5' : 'md:col-span-9'">
          <label for="cth-winner" class="label-augusta">
            Closest to the Hole Winner (Hole {{ round.courseCthHoleNumber }})
          </label>
          <select id="cth-winner" v-model="cthWinnerGolferId" class="select-augusta" :disabled="disabled">
            <option disabled value="">Select a player...</option>
            <option v-for="player in allParticipants" :key="player.golferId" :value="player.golferId">
              {{ player.fullName }}
            </option>
          </select>
        </div>

        <div v-if="isTieDetected" class="md:col-span-4">
          <label
            for="tie-breaker-winner"
            class="label-augusta"
            :class="overallWinnerTeamIdOverride ? 'text-[var(--clubhouse-ink)]' : 'text-[var(--clubhouse-danger-text)]'"
          >
            {{ overallWinnerTeamIdOverride ? '1st Place Tie-Breaker' : 'Resolve Tie for 1st Place' }}
          </label>
          <select
            id="tie-breaker-winner"
            v-model="overallWinnerTeamIdOverride"
            class="select-augusta"
            :class="overallWinnerTeamIdOverride ? '' : 'border-[var(--clubhouse-danger-text)]!'"
            :disabled="disabled"
          >
            <option disabled value="">Select a winning team...</option>
            <option v-for="team in tiedTeams" :key="team.teamId" :value="team.teamId">
              {{ team.teamNameOrNumber }}
            </option>
          </select>
        </div>

        <div class="md:col-span-3">
          <button
            type="button"
            class="btn-augusta w-full"
            :disabled="!canFinalize"
            @click="finalize"
          >
            Finalize
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
