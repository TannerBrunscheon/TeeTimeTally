<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, Banknote, CheckCircle2, Coins, Repeat } from '@lucide/vue';
import { formatCurrency } from '@/lib/format';
import type { GetRoundByIdResponse } from '@/models';

const props = defineProps<{ round: GetRoundByIdResponse }>();

const sortedPayouts = computed(() =>
  props.round.playerPayouts
    ? props.round.playerPayouts.toSorted((a, b) => b.totalWinnings - a.totalWinnings)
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
  <div class="card-augusta">
    <div class="card-augusta-header flex-wrap">
      <span class="flex items-center gap-2">
        <Banknote class="h-4 w-4 text-[var(--augusta-text)]" />
        <span>Payout Summary</span>
      </span>
      <span
        class="flex items-center gap-1.5 font-sans text-xs font-medium tabular-nums"
        :class="isBalanced ? 'text-[var(--clubhouse-success-text)]' : 'text-[var(--clubhouse-warning-text)]'"
      >
        <CheckCircle2 v-if="isBalanced" class="h-4 w-4" />
        <AlertTriangle v-else class="h-4 w-4" />
        <span>
          {{
            isBalanced
              ? `Pot Balanced (${formatCurrency(round.totalPot)})`
              : `Pot Mismatch (${formatCurrency(totalAccountedFor)} of ${formatCurrency(round.totalPot)})`
          }}
        </span>
      </span>
    </div>

    <div class="card-augusta-body">
      <div class="mb-4 grid grid-cols-2 gap-4 text-center tabular-nums md:grid-cols-4">
        <div>
          <div class="text-xs text-[var(--clubhouse-muted)]">Total Pot</div>
          <div class="text-2xl font-bold text-[var(--augusta-text)]">{{ formatCurrency(round.totalPot) }}</div>
          <div class="text-xs text-[var(--clubhouse-muted)]">
            {{ round.numPlayers }} &times; {{ formatCurrency(round.financials.originalBuyInAmount) }}
          </div>
        </div>

        <div>
          <div class="text-xs text-[var(--clubhouse-muted)]">Skins Paid</div>
          <div class="text-2xl font-bold">{{ formatCurrency(skinsPaid) }}</div>
          <div class="text-xs text-[var(--clubhouse-muted)]">
            {{ formatCurrency(round.financials.perRoundCalculatedSkinValuePerHole) }} / hole
          </div>
        </div>

        <div>
          <div class="text-xs text-[var(--clubhouse-muted)]">CTH Payout</div>
          <div class="text-2xl font-bold">{{ formatCurrency(cthPaid) }}</div>
          <div v-if="round.cthWinnerGolferName" class="truncate text-xs text-[var(--clubhouse-muted)]">
            {{ round.cthWinnerGolferName }}
          </div>
        </div>

        <div>
          <div class="text-xs text-[var(--clubhouse-muted)]">Overall Winner(s)</div>
          <div class="text-2xl font-bold">{{ formatCurrency(overallPaid) }}</div>
          <div class="text-xs text-[var(--clubhouse-muted)]">Low team score</div>
        </div>
      </div>

      <hr class="my-4 border-0 border-t border-[var(--clubhouse-border)]" />

      <h3 class="m-0 mb-3 text-lg font-bold text-[var(--clubhouse-ink)]">Player Winnings</h3>
      <div class="overflow-x-auto">
        <table class="table-augusta tabular-nums">
          <thead>
            <tr>
              <th>Player</th>
              <th>Team</th>
              <th class="text-right">Skins</th>
              <th class="text-right">CTH</th>
              <th class="text-right">Overall</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="payout in sortedPayouts" :key="payout.golferId" class="odd:bg-[var(--clubhouse-surface)] even:bg-[var(--clubhouse-surface-muted)]">
              <td class="font-medium">{{ payout.fullName }}</td>
              <td class="text-xs text-[var(--clubhouse-muted)]">{{ payout.teamName }}</td>
              <td class="text-right">{{ formatCurrency(payout.breakdown.skinsWinnings) }}</td>
              <td class="text-right">{{ formatCurrency(payout.breakdown.cthWinnings) }}</td>
              <td class="text-right">{{ formatCurrency(payout.breakdown.overallWinnings) }}</td>
              <td class="text-right font-bold text-[var(--augusta-text)]">{{ formatCurrency(payout.totalWinnings) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2">Total Paid to Players</td>
              <td class="text-right">{{ formatCurrency(skinsPaid) }}</td>
              <td class="text-right">{{ formatCurrency(cthPaid) }}</td>
              <td class="text-right">{{ formatCurrency(overallPaid) }}</td>
              <td class="text-right text-[var(--augusta-text)]">{{ formatCurrency(totalPaidToPlayers) }}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div
        v-if="hasRollover"
        class="rollover-callout mt-4 flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div class="flex items-center gap-3">
          <div class="rollover-icon flex items-center justify-center rounded-full">
            <Repeat class="h-6 w-6" />
          </div>
          <div>
            <div class="font-bold">Unclaimed Skins Rollover</div>
            <div class="text-xs text-[var(--clubhouse-muted)]">
              Tied skins on the closing hole(s) were not won and remain in the pot.
            </div>
          </div>
        </div>
        <div class="text-2xl font-bold tabular-nums rollover-amount">
          {{ formatCurrency(rolloverAmount) }}
        </div>
      </div>

      <div
        v-if="hasRoundingRemainder"
        class="rollover-callout mt-4 flex flex-wrap items-center justify-between gap-3 p-4"
      >
        <div class="flex items-center gap-3">
          <div class="rollover-icon flex items-center justify-center rounded-full">
            <Coins class="h-6 w-6" />
          </div>
          <div>
            <div class="font-bold">Unsplit Rounding Remainder</div>
            <div class="text-xs text-[var(--clubhouse-muted)]">
              Leftover cents from dividing team payouts equally remain in the pot.
            </div>
          </div>
        </div>
        <div class="text-2xl font-bold tabular-nums rollover-amount">
          {{ formatCurrency(roundingRemainder) }}
        </div>
      </div>
    </div>
  </div>
</template>
