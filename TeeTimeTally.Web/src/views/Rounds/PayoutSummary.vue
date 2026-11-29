<script setup lang="ts">
import { computed } from 'vue';
import type { GetRoundByIdResponse } from '@/models/round';

const props = defineProps<{ round: GetRoundByIdResponse }>();

const formatCurrency = (value?: number | null) =>
  (value ?? 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const sortedPayouts = computed(() =>
  props.round.playerPayouts
    ? [...props.round.playerPayouts].sort((a, b) => b.totalWinnings - a.totalWinnings)
    : [],
);
</script>

<template>
  <div class="card shadow-sm">
    <div class="card-header d-flex justify-content-between align-items-center">
      <span><i class="bi bi-cash-stack me-2"></i>Payout Summary</span>
      <span class="badge badge-gold">Finalized</span>
    </div>
    <div class="card-body">
      <div class="row text-center g-3 tabular-nums mb-3">
        <div class="col-6 col-md-3">
          <div class="small text-muted">Total Pot</div>
          <div class="fs-4 fw-bold text-primary">{{ formatCurrency(round.totalPot) }}</div>
        </div>
        <div class="col-6 col-md-3">
          <div class="small text-muted">Skins Payout</div>
          <div class="fs-4 fw-bold">{{ formatCurrency(round.finalTotalSkinsPayout) }}</div>
        </div>
        <div class="col-6 col-md-3">
          <div class="small text-muted">CTH Payout</div>
          <div class="fs-4 fw-bold">{{ formatCurrency(round.financials.perRoundCalculatedCthPayout) }}</div>
        </div>
        <div class="col-6 col-md-3">
          <div class="small text-muted">Overall Winner(s)</div>
          <div class="fs-4 fw-bold">{{ formatCurrency(round.finalOverallWinnerPayoutAmount) }}</div>
        </div>
      </div>

      <hr />
      <h5 class="mb-3">Player Winnings</h5>
      <div class="table-responsive">
        <table class="table table-striped table-hover tabular-nums mb-0">
          <thead>
            <tr>
              <th>Player</th>
              <th>Team</th>
              <th class="text-end">Skins</th>
              <th class="text-end">CTH</th>
              <th class="text-end">Overall</th>
              <th class="text-end">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payout in sortedPayouts" :key="payout.golferId">
              <td class="fw-medium">{{ payout.fullName }}</td>
              <td><small class="text-muted">{{ payout.teamName }}</small></td>
              <td class="text-end">{{ formatCurrency(payout.breakdown.skinsWinnings) }}</td>
              <td class="text-end">{{ formatCurrency(payout.breakdown.cthWinnings) }}</td>
              <td class="text-end">{{ formatCurrency(payout.breakdown.overallWinnings) }}</td>
              <td class="text-end fw-bold text-primary">{{ formatCurrency(payout.totalWinnings) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="round.finalSkinRolloverAmount && round.finalSkinRolloverAmount > 0" class="alert alert-warning mt-3 mb-0 small">
        <strong>Rollover:</strong> {{ formatCurrency(round.finalSkinRolloverAmount) }} from skins was not won and rolled over.
      </div>
      <div v-if="round.payoutVerificationMessage" class="alert alert-light border mt-3 mb-0 small text-muted">
        {{ round.payoutVerificationMessage }}
      </div>
    </div>
  </div>
</template>
