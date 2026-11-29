<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import * as groupsApi from '@/api/groups';
import { useReportTable } from '@/composables/useReportTable';
import { getErrorMessage } from '@/lib/api';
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

const { sortBy, sortDir, toggleSort, displayedNet, sortedPlayers } = useReportTable(report, group);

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

function formatCurrency(value?: number | null) {
  if (value === null || value === undefined) return '—';
  return `$${value.toFixed(2)}`;
}

function formatRoundDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatNullableNumber(value?: number | null) {
  if (value === null || value === undefined) return '—';
  return value.toFixed(2);
}
</script>

<template>
  <div class="mb-5">
    <button
      class="btn btn-outline-primary btn-sm mb-3 rounded-pill"
      @click="router.push({ name: 'group-detail', params: { groupId } })"
    >
      <i class="bi bi-arrow-left me-1"></i>Back to Group
    </button>

    <h1 class="mb-3">{{ year }} Year-End Report</h1>

    <div v-if="isLoading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
    </div>

    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

    <div v-else-if="report">
      <div class="card shadow-sm mb-4">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span>{{ group?.name || 'Group Summary' }}</span>
          <span class="text-muted small">Season {{ year }}</span>
        </div>
        <div class="card-body">
          <div class="row text-center g-3 tabular-nums">
            <div class="col-6 col-md-3">
              <div class="small text-muted">Rounds Played</div>
              <div class="fs-4 fw-bold text-primary">{{ report.groupSummary.roundsCount }}</div>
              <div class="small text-muted">{{ report.groupSummary.totalMemberRounds ?? 0 }} member rounds</div>
            </div>
            <div class="col-6 col-md-3">
              <div class="small text-muted">Avg Score / Round</div>
              <div class="fs-4 fw-bold text-primary">{{ formatNullableNumber(report.groupSummary.avgGroupVsPar) }}</div>
              <div class="small text-muted">Median: {{ formatNullableNumber(report.groupSummary.medianGroupVsPar) }}</div>
            </div>
            <div class="col-6 col-md-3">
              <div class="small text-muted">Total Season Pot</div>
              <div class="fs-4 fw-bold">{{ formatCurrency(report.groupSummary.totalPotSum) }}</div>
            </div>
            <div class="col-6 col-md-3">
              <div class="small text-muted">Largest Pot</div>
              <div class="fs-4 fw-bold">{{ formatCurrency(report.groupSummary.maxPot) }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card trophy-card shadow-sm mb-4" data-testid="best-score-card">
        <div class="card-body">
          <div class="small text-uppercase fw-semibold opacity-75 mb-2">
            <i class="bi bi-trophy-fill me-1"></i>Best Score of {{ year }}
          </div>
          <div v-if="report.bestScores.length" class="d-flex flex-column gap-3">
            <div v-for="b in report.bestScores" :key="b.roundId" class="d-flex flex-wrap align-items-center gap-3">
              <div class="display-5 fw-bold tabular-nums lh-1">{{ b.score }}</div>
              <div>
                <div class="fs-5 fw-semibold">{{ b.players.map((p) => p.fullName).join(' & ') }}</div>
                <div class="small opacity-75">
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

      <div class="card shadow-sm mb-4">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span>Player Standings</span>
          <span class="small opacity-75">{{ report.groupSummary.roundsCount }} rounds</span>
        </div>
        <div class="card-body p-0 table-responsive">
          <table class="table table-striped table-hover tabular-nums mb-0">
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
              <tr v-for="p in sortedPlayers" :key="p.golferId">
                <td class="fw-medium">{{ p.fullName }}</td>
                <td>{{ p.timesPlayed }}</td>
                <td>{{ p.wins ?? 0 }}</td>
                <td>{{ p.closestToHoleCount ?? 0 }}</td>
                <td class="fw-semibold">{{ formatCurrency(p.totalWinnings) }}</td>
                <td>{{ formatCurrency(displayedNet(p)) }}</td>
                <td>{{ p.timesPlayed ? formatCurrency(displayedNet(p) / p.timesPlayed) : '—' }}</td>
                <td>{{ formatNullableNumber(p.avgVsParPerRound) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-md-6">
          <div class="card shadow-sm h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span>Top Players</span>
            </div>
            <div class="card-body">
              <p class="mb-2">
                <strong>Best Average:</strong>
                <span v-if="report.bestPlayerByAvgVsPar" class="ms-1">
                  {{ report.bestPlayerByAvgVsPar.fullName }} — {{ formatNullableNumber(report.bestPlayerByAvgVsPar.avgVsParPerRound) }}
                </span>
                <span v-else class="text-muted ms-1">N/A (min 3 rounds)</span>
              </p>
              <p class="mb-0">
                <strong>Most CTH Wins:</strong>
                <span v-if="report.bestPlayerByCth" class="ms-1">
                  {{ report.bestPlayerByCth.fullName }} ({{ report.bestPlayerByCth.closestToHoleCount }})
                </span>
                <span v-else class="text-muted ms-1">N/A</span>
              </p>
            </div>
          </div>
        </div>

        <div class="col-md-6">
          <div class="card shadow-sm h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span>Top Teams</span>
            </div>
            <div class="card-body">
              <p class="mb-2">
                <strong>Best Team (Avg):</strong>
                <span v-if="report.bestTeamsByAvg?.length" class="ms-1">
                  {{ report.bestTeamsByAvg.map((t) => `${t.teamName} (${formatNullableNumber(t.avgScorePerRound)})`).join(' · ') }}
                </span>
                <span v-else class="text-muted ms-1">N/A (min 3 rounds)</span>
              </p>
              <p class="mb-0">
                <strong>Most Played Together:</strong>
                <span v-if="report.mostPlayedTeams?.length" class="ms-1">
                  {{ report.mostPlayedTeams.map((t) => `${t.members.map((m) => m.fullName).join(', ')} (${t.count})`).join(' · ') }}
                </span>
                <span v-else class="text-muted ms-1">N/A</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="alert alert-light border">No report available.</div>
  </div>
</template>
