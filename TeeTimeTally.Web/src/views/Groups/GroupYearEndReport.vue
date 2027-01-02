<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Trophy } from '@lucide/vue';
import * as groupsApi from '@/api/groups';
import { useReportTable, type ReportSortKey } from '@/composables/useReportTable';
import { getErrorMessage } from '@/lib/api';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import type { Group, GroupYearEndReportResponse } from '@/models';
import ReportTableHeader from '@/components/ReportTableHeader.vue';

const route = useRoute();
const router = useRouter();
const groupId = String(route.params.groupId ?? '');
const year = Number(route.params.year ?? new Date().getFullYear());

const report = ref<GroupYearEndReportResponse | null>(null);
const group = ref<Group | null>(null);
const isLoading = ref(true);
const error = ref<string | null>(null);

const { sortBy, sortDir, toggleSort, displayedNet, sortedPlayers } = useReportTable(report);

const SORT_LABELS: Record<ReportSortKey, string> = {
  fullName: 'Player',
  timesPlayed: 'Played',
  wins: 'Wins',
  cth: 'CTH',
  winnings: 'Winnings',
  net: 'Skins',
  netPerRound: 'Skins per round',
  avg: 'Avg Score',
  median: 'Median Score',
};

const sortAnnouncement = computed(
  () => `Sorted by ${SORT_LABELS[sortBy.value]}, ${sortDir.value === 'asc' ? 'ascending' : 'descending'}`,
);

onMounted(async () => {
  isLoading.value = true;
  error.value = null;
  try {
    const [r, g] = await Promise.all([
      groupsApi.getGroupYearEndReport(groupId, year),
      groupsApi.getGroupById(groupId),
    ]);
    report.value = r;
    group.value = g;
  } catch (err) {
    error.value = getErrorMessage(err, 'Failed to load year-end report.');
  } finally {
    isLoading.value = false;
  }
});

const formatRoundDate = (value: string) => formatDate(value);
const formatNullableNumber = (value?: number | null) => formatNumber(value);
</script>

<template>
  <div class="mb-8">
    <button
      type="button"
      class="btn-augusta-outline btn-augusta-sm mb-4 px-3"
      @click="router.push({ name: 'group-detail', params: { groupId } })"
    >
      <ArrowLeft class="h-4 w-4" />
      <span>Back to Group</span>
    </button>

    <h1 class="m-0 mb-4 text-3xl font-bold text-[var(--clubhouse-ink)]">{{ year }} Year-End Report</h1>

    <div v-if="isLoading" class="flex justify-center py-10">
      <span class="spinner-augusta" role="status"></span>
    </div>

    <div v-else-if="error" class="alert-augusta-danger">{{ error }}</div>

    <div v-else-if="report">
      <div class="card-augusta mb-5">
        <div class="card-augusta-header">
          <span>{{ group?.name || 'Group Summary' }}</span>
          <span class="text-xs opacity-80">Season {{ year }}</span>
        </div>
        <div class="card-augusta-body">
          <div class="grid grid-cols-2 gap-4 text-center tabular-nums md:grid-cols-4">
            <div>
              <div class="text-xs text-[var(--clubhouse-muted)]">Rounds Played</div>
              <div class="text-2xl font-bold text-[var(--augusta-text)]">{{ report.groupSummary.roundsCount }}</div>
              <div class="text-xs text-[var(--clubhouse-muted)]">{{ report.groupSummary.totalMemberRounds ?? 0 }} member rounds</div>
            </div>
            <div>
              <div class="text-xs text-[var(--clubhouse-muted)]">Avg Score / Round</div>
              <div class="text-2xl font-bold text-[var(--augusta-text)]">{{ formatNullableNumber(report.groupSummary.avgGroupVsPar) }}</div>
              <div class="text-xs text-[var(--clubhouse-muted)]">Median: {{ formatNullableNumber(report.groupSummary.medianGroupVsPar) }}</div>
            </div>
            <div>
              <div class="text-xs text-[var(--clubhouse-muted)]">Total Season Pot</div>
              <div class="text-2xl font-bold">{{ formatCurrency(report.groupSummary.totalPotSum) }}</div>
            </div>
            <div>
              <div class="text-xs text-[var(--clubhouse-muted)]">Largest Pot</div>
              <div class="text-2xl font-bold">{{ formatCurrency(report.groupSummary.maxPot) }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card-augusta trophy-card mb-5" data-testid="best-score-card">
        <div class="card-augusta-body">
          <div class="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide opacity-80">
            <Trophy class="h-4 w-4 text-[var(--masters-gold)]" />
            <span>Best Score of {{ year }}</span>
          </div>
          <div v-if="report.bestScores.length" class="flex flex-col gap-3">
            <div
              v-for="b in report.bestScores"
              :key="`${b.roundId}-${b.players.map((p) => p.golferId).join('-')}`"
              class="flex flex-wrap items-center gap-4"
            >
              <div class="text-5xl font-bold leading-none text-[var(--masters-gold)] tabular-nums">{{ b.score }}</div>
              <div>
                <div class="text-xl font-semibold">{{ b.players.map((p) => p.fullName).join(' & ') }}</div>
                <div class="text-sm opacity-80">
                  {{ b.courseName }} &middot; {{ formatRoundDate(b.roundDate) }} &middot;
                  <router-link
                    :to="{ name: 'round-overview', params: { roundId: b.roundId } }"
                    class="trophy-link"
                  >View scorecard</router-link>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="opacity-75">No finalized rounds yet.</div>
        </div>
      </div>

      <div class="card-augusta mb-5">
        <div class="card-augusta-header">
          <span>Player Standings</span>
          <span class="text-xs opacity-80">{{ report.groupSummary.roundsCount }} rounds</span>
        </div>
        <div class="sr-only" role="status" aria-live="polite">{{ sortAnnouncement }}</div>
        <div class="overflow-x-auto">
          <table class="table-augusta tabular-nums">
            <thead>
              <tr>
                <ReportTableHeader label="Player" sortKey="fullName" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="Played" sortKey="timesPlayed" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="Wins" sortKey="wins" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="CTH" sortKey="cth" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="Winnings" sortKey="winnings" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="Skins" sortKey="net" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="Skins / Rd" sortKey="netPerRound" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
                <ReportTableHeader label="Avg Score" sortKey="avg" :sortBy="sortBy" :sortDir="sortDir" :toggleSort="toggleSort" />
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in sortedPlayers" :key="p.golferId" class="odd:bg-[var(--clubhouse-surface)] even:bg-[var(--clubhouse-surface-muted)]">
                <td class="font-medium">{{ p.fullName }}</td>
                <td>{{ p.timesPlayed }}</td>
                <td>{{ p.wins ?? 0 }}</td>
                <td>{{ p.closestToHoleCount ?? 0 }}</td>
                <td class="font-semibold">{{ formatCurrency(p.totalWinnings) }}</td>
                <td>{{ formatCurrency(displayedNet(p)) }}</td>
                <td>{{ p.timesPlayed ? formatCurrency(displayedNet(p) / p.timesPlayed) : '—' }}</td>
                <td>{{ formatNullableNumber(p.avgVsParPerRound) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div class="card-augusta h-full">
          <div class="card-augusta-header">Top Players</div>
          <div class="card-augusta-body space-y-2 text-sm">
            <p class="m-0">
              <strong>Best Average:</strong>
              <span v-if="report.bestPlayerByAvgVsPar" class="ml-1">
                {{ report.bestPlayerByAvgVsPar.fullName }} — {{ formatNullableNumber(report.bestPlayerByAvgVsPar.avgVsParPerRound) }}
              </span>
              <span v-else class="ml-1 text-[var(--clubhouse-muted)]">N/A (min 3 rounds)</span>
            </p>
            <p class="m-0">
              <strong>Most CTH Wins:</strong>
              <span v-if="report.bestPlayerByCth" class="ml-1">
                {{ report.bestPlayerByCth.fullName }} ({{ report.bestPlayerByCth.closestToHoleCount }})
              </span>
              <span v-else class="ml-1 text-[var(--clubhouse-muted)]">N/A</span>
            </p>
          </div>
        </div>

        <div class="card-augusta h-full">
          <div class="card-augusta-header">Top Teams</div>
          <div class="card-augusta-body space-y-2 text-sm">
            <p class="m-0">
              <strong>Best Team (Avg):</strong>
              <span v-if="report.bestTeamsByAvg?.length" class="ml-1">
                {{ report.bestTeamsByAvg.map((t) => `${t.teamName} (${formatNullableNumber(t.avgScorePerRound)})`).join(' · ') }}
              </span>
              <span v-else class="ml-1 text-[var(--clubhouse-muted)]">N/A (min 3 rounds)</span>
            </p>
            <p class="m-0">
              <strong>Most Played Together:</strong>
              <span v-if="report.mostPlayedTeams?.length" class="ml-1">
                {{ report.mostPlayedTeams.map((t) => `${t.members.map((m) => m.fullName).join(', ')} (${t.count})`).join(' · ') }}
              </span>
              <span v-else class="ml-1 text-[var(--clubhouse-muted)]">N/A</span>
            </p>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="alert-augusta-info">No report available.</div>
  </div>
</template>
