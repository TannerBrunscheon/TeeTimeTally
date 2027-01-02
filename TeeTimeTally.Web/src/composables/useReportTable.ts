import { ref, computed } from 'vue';
import type { Ref } from 'vue';
import type { GroupYearEndReportResponse, PlayerYearStats } from '@/models';

export type ReportSortKey =
  | 'fullName'
  | 'timesPlayed'
  | 'wins'
  | 'cth'
  | 'winnings'
  | 'net'
  | 'netPerRound'
  | 'avg'
  | 'median';

const textCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

export function useReportTable(report: Ref<GroupYearEndReportResponse | null>) {
  const sortBy = ref<ReportSortKey>('timesPlayed');
  const sortDir = ref<'asc' | 'desc'>('desc');

  function toggleSort(key: string) {
    const typedKey = key as ReportSortKey;
    if (sortBy.value === typedKey) {
      sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc';
    } else {
      sortBy.value = typedKey;
      sortDir.value = 'desc';
    }
  }

  function displayedNet(player: PlayerYearStats): number {
    return player.skinsWinnings ?? 0;
  }

  function displayedNetPerRound(player: PlayerYearStats): number {
    const times = player.timesPlayed ?? 0;
    return times === 0 ? 0 : displayedNet(player) / times;
  }

  const sortedPlayers = computed<PlayerYearStats[]>(() => {
    if (!report.value) return [];
    const dir = sortDir.value === 'asc' ? 1 : -1;
    return report.value.players.toSorted((a, b) => {
      switch (sortBy.value) {
        case 'fullName':
          return textCollator.compare(a.fullName, b.fullName) * dir;
        case 'timesPlayed':
          return (a.timesPlayed - b.timesPlayed) * dir;
        case 'wins':
          return ((a.wins ?? 0) - (b.wins ?? 0)) * dir;
        case 'cth':
          return ((a.closestToHoleCount ?? 0) - (b.closestToHoleCount ?? 0)) * dir;
        case 'winnings':
          return ((a.totalWinnings ?? 0) - (b.totalWinnings ?? 0)) * dir;
        case 'net':
          return (displayedNet(a) - displayedNet(b)) * dir;
        case 'netPerRound':
          return (displayedNetPerRound(a) - displayedNetPerRound(b)) * dir;
        case 'avg':
          return ((a.avgVsParPerRound ?? Number.MAX_SAFE_INTEGER) - (b.avgVsParPerRound ?? Number.MAX_SAFE_INTEGER)) * dir;
        case 'median':
          return ((a.medianVsParPerRound ?? Number.MAX_SAFE_INTEGER) - (b.medianVsParPerRound ?? Number.MAX_SAFE_INTEGER)) * dir;
        default:
          return 0;
      }
    });
  });

  return { sortBy, sortDir, toggleSort, displayedNet, displayedNetPerRound, sortedPlayers };
}
