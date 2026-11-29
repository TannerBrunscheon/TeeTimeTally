<script setup lang="ts">
import { ref, computed, watch } from 'vue';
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
  <div class="card shadow-sm">
    <div class="card-header">
      <i class="bi bi-flag-fill me-2"></i>Finalize Round
    </div>
    <div class="card-body">
      <div v-if="validationMessage" class="alert alert-warning py-2 mb-3">{{ validationMessage }}</div>

      <div class="row align-items-end g-3">
        <div class="col-md-5">
          <label for="cth-winner" class="form-label fw-semibold">
            Closest to the Hole Winner (Hole {{ round.courseCthHoleNumber }})
          </label>
          <select id="cth-winner" v-model="cthWinnerGolferId" class="form-select" :disabled="disabled">
            <option disabled value="">Select a player...</option>
            <option v-for="player in allParticipants" :key="player.golferId" :value="player.golferId">
              {{ player.fullName }}
            </option>
          </select>
        </div>

        <div v-if="isTieDetected" class="col-md-5">
          <label for="tie-breaker-winner" class="form-label fw-semibold text-danger">
            Resolve Tie for 1st Place
          </label>
          <select
            id="tie-breaker-winner"
            v-model="overallWinnerTeamIdOverride"
            class="form-select border-danger"
            :disabled="disabled"
          >
            <option disabled value="">Select a winning team...</option>
            <option v-for="team in tiedTeams" :key="team.teamId" :value="team.teamId">
              {{ team.teamNameOrNumber }}
            </option>
          </select>
        </div>

        <div class="col-md-2 d-grid">
          <button class="btn btn-primary rounded-pill" :disabled="!canFinalize" @click="finalize">
            <i class="bi bi-check-circle-fill me-1"></i>Finalize
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
