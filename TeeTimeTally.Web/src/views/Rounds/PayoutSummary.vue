<script setup lang="ts">
import { computed } from 'vue';
import { formatCurrency } from '@/lib/format';
import type { GetRoundByIdResponse } from '@/models';

const props = defineProps<{ round: GetRoundByIdResponse }>();

const sortedPayouts = computed(() =>
  props.round.playerPayouts
    ? [...props.round.playerPayouts].sort((a, b) => b.totalWinnings - a.totalWinnings)
    : [],
);

const skinsPaid = computed(() => props.round.finalTotalSkinsPayout ?? 0);
const cthPaid = computed(() =>
  props.round.cthWinnerGolferId ? props.round.financials.perRoundCalculatedCthPayout : 0,
);
const overallPaid = computed(() => props.round.finalOverallWinnerPayoutAmount ?? 0);
const rolloverAmount = computed(() => props.round.finalSkinRolloverAmount ?? 0);
const hasRollover = computed(() => rolloverAmount.value > 0);

const totalPaidToPlayers = computed(() => skinsPaid.value + cthPaid.value + overallPaid.value);
const rawRemainder = computed(
  () => Math.round((props.round.totalPot - (totalPaidToPlayers.value + rolloverAmount.value)) * 100) / 100,
);
const roundingRemainder = computed(() =>
  rawRemainder.value > 0 && rawRemainder.value <= 0.02 * Math.max(1, props.round.numPlayers)
    ? rawRemainder.value
    : 0,
);
const hasRoundingRemainder = computed(() => roundingRemainder.value > 0);
const totalAccountedFor = computed(
  () => totalPaidToPlayers.value + rolloverAmount.value + roundingRemainder.value,
);

const isBalanced = computed(
  () => Math.abs(totalAccountedFor.value - props.round.totalPot) < 0.005,
);
</script>

<template>
  <div class="card shadow-sm">
    <div class="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
      <span><i class="bi bi-cash-stack me-2"></i>Payout Summary</span>
      <span class="small opacity-90 tabular-nums">
        <i
          :class="
            isBalanced
              ? 'bi bi-check-circle-fill me-1'
              : 'bi bi-exclamation-triangle-fill text-warning me-1'
          "
        ></i>
        {{
          isBalanced
            ? `Pot Balanced (${formatCurrency(round.totalPot)})`
            : `Pot Mismatch (${formatCurrency(totalAccountedFor)} of ${formatCurrency(round.totalPot)})`
        }}
      </span>
    </div>

    <div class="card-body">
      <div class="row text-center g-3 tabular-nums mb-3">
        <div class="col-6 col-md-3">
          <div class="small text-muted">Total Pot</div>
          <div class="fs-4 fw-bold text-primary">{{ formatCurrency(round.totalPot) }}</div>
          <div class="small text-muted">
            {{ round.numPlayers }} &times; {{ formatCurrency(round.financials.originalBuyInAmount) }}
          </div>
        </div>

        <div class="col-6 col-md-3">
          <div class="small text-muted">Skins Paid</div>
          <div class="fs-4 fw-bold">{{ formatCurrency(skinsPaid) }}</div>
          <div class="small text-muted">
            {{ formatCurrency(round.financials.perRoundCalculatedSkinValuePerHole) }} / hole
          </div>
        </div>

        <div class="col-6 col-md-3">
          <div class="small text-muted">CTH Payout</div>
          <div class="fs-4 fw-bold">{{ formatCurrency(cthPaid) }}</div>
          <div v-if="round.cthWinnerGolferName" class="small text-muted text-truncate">
            {{ round.cthWinnerGolferName }}
          </div>
        </div>

        <div class="col-6 col-md-3">
          <div class="small text-muted">Overall Winner(s)</div>
          <div class="fs-4 fw-bold">{{ formatCurrency(overallPaid) }}</div>
          <div class="small text-muted">Low team score</div>
        </div>
      </div>

      <hr />

      <h5 class="mb-3">Player Winnings</h5>
      <div class="table-responsive">
        <table class="table table-striped table-hover tabular-nums align-middle mb-0">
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
          <tfoot class="table-group-divider">
            <tr class="fw-semibold">
              <td colspan="2">Total Paid to Players</td>
              <td class="text-end">{{ formatCurrency(skinsPaid) }}</td>
              <td class="text-end">{{ formatCurrency(cthPaid) }}</td>
              <td class="text-end">{{ formatCurrency(overallPaid) }}</td>
              <td class="text-end text-primary">{{ formatCurrency(totalPaidToPlayers) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div
        v-if="hasRollover"
        class="rollover-callout d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 mt-3"
      >
        <div class="d-flex align-items-center gap-3">
          <div class="rollover-icon d-flex align-items-center justify-content-center rounded-circle">
            <i class="bi bi-arrow-repeat fs-4"></i>
          </div>
          <div>
            <div class="fw-bold">Unclaimed Skins Rollover</div>
            <div class="small text-muted">
              Tied skins on the closing hole(s) were not won and remain in the pot.
            </div>
          </div>
        </div>
        <div class="fs-3 fw-bold tabular-nums rollover-amount">
          {{ formatCurrency(rolloverAmount) }}
        </div>
      </div>

      <div
        v-if="hasRoundingRemainder"
        class="rollover-callout d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 mt-3"
      >
        <div class="d-flex align-items-center gap-3">
          <div class="rollover-icon d-flex align-items-center justify-content-center rounded-circle">
            <i class="bi bi-coin fs-4"></i>
          </div>
          <div>
            <div class="fw-bold">Unsplit Rounding Remainder</div>
            <div class="small text-muted">
              Leftover cents from dividing team payouts equally remain in the pot.
            </div>
          </div>
        </div>
        <div class="fs-3 fw-bold tabular-nums rollover-amount">
          {{ formatCurrency(roundingRemainder) }}
        </div>
      </div>
    </div>
  </div>
</template>
