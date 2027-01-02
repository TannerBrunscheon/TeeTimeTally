import { computed, ref, watch, type Ref } from 'vue';
import type { GetRoundByIdResponse, TeamHoleScoreRequest } from '@/models/round';

export type ScoreMap = Record<string, Record<number, number | null>>;
export type DirtyScoreMap = Record<string, Record<number, number>>;
export type TeamScoreTotals = Record<string, { front: number; back: number; total: number }>;

export function calculateTeamScores(
  teamIds: string[],
  scores: ScoreMap,
): TeamScoreTotals {
  const result: TeamScoreTotals = {};
  for (const teamId of teamIds) {
    let front = 0;
    let back = 0;
    for (let i = 1; i <= 9; i++) front += scores[teamId]?.[i] ?? 0;
    for (let i = 10; i <= 18; i++) back += scores[teamId]?.[i] ?? 0;
    result[teamId] = { front, back, total: front + back };
  }
  return result;
}

export function findTiedTeamIds(status: string, totals: TeamScoreTotals): Set<string> {
  if (status !== 'Completed' && status !== 'Finalized') {
    return new Set<string>();
  }
  const positiveTotals = Object.values(totals)
    .map((s) => s.total)
    .filter((t) => t > 0);
  if (positiveTotals.length === 0) return new Set<string>();

  const minScore = Math.min(...positiveTotals);
  const tied = Object.entries(totals)
    .filter(([, s]) => s.total === minScore)
    .map(([teamId]) => teamId);
  return tied.length > 1 ? new Set(tied) : new Set<string>();
}

export function findSoloLeaderTeamId(status: string, totals: TeamScoreTotals): string | null {
  if (status !== 'Completed' && status !== 'Finalized') {
    return null;
  }
  const positiveEntries = Object.entries(totals).filter(([, s]) => s.total > 0);
  if (positiveEntries.length < 2) return null;

  const minScore = Math.min(...positiveEntries.map(([, s]) => s.total));
  const leaders = positiveEntries.filter(([, s]) => s.total === minScore);
  return leaders.length === 1 ? leaders[0][0] : null;
}

export function findSkinWinnersByHole(
  teamIds: string[],
  scores: ScoreMap,
): Record<number, string | null> {
  const winners: Record<number, string | null> = {};
  if (teamIds.length < 2) return winners;

  for (let hole = 1; hole <= 18; hole++) {
    const entries = teamIds
      .map((teamId) => ({ teamId, score: scores[teamId]?.[hole] }))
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
}

export function useScorecard(round: Ref<GetRoundByIdResponse>, readonly: Ref<boolean>) {
  const localScores = ref<ScoreMap>({});
  const dirtyScores = ref<DirtyScoreMap>({});

  const teamIds = computed(() => round.value.teams.map((t) => t.teamId));
  const isDirty = computed(() => Object.keys(dirtyScores.value).length > 0);
  const teamScores = computed(() => calculateTeamScores(teamIds.value, localScores.value));
  const tiedTeamIds = computed(() => findTiedTeamIds(round.value.status, teamScores.value));
  const soloLeaderTeamId = computed(() => findSoloLeaderTeamId(round.value.status, teamScores.value));
  const skinWinnerByHole = computed(() => findSkinWinnersByHole(teamIds.value, localScores.value));

  const getScore = (teamId: string, holeNumber: number) => localScores.value[teamId]?.[holeNumber];
  const isHoleDirty = (teamId: string, holeNumber: number) =>
    dirtyScores.value[teamId]?.[holeNumber] !== undefined;
  const isSkinWinner = (teamId: string, holeNumber: number) =>
    skinWinnerByHole.value[holeNumber] === teamId;

  function clearDirtyScore(teamId: string, holeNumber: number) {
    if (!dirtyScores.value[teamId]?.[holeNumber]) return;
    delete dirtyScores.value[teamId][holeNumber];
    if (Object.keys(dirtyScores.value[teamId]).length === 0) {
      delete dirtyScores.value[teamId];
    }
  }

  function updateScore(teamId: string, holeNumber: number, rawValue: string) {
    if (readonly.value) return;
    const originalScore = round.value.scores.find(
      (s) => s.teamId === teamId && s.holeNumber === holeNumber,
    )?.score;

    if (rawValue === '') {
      if (!localScores.value[teamId]) localScores.value[teamId] = {};
      localScores.value[teamId][holeNumber] = null;
      clearDirtyScore(teamId, holeNumber);
      return;
    }

    const score = parseInt(rawValue, 10);
    if (!Number.isNaN(score) && score > 0) {
      if (!localScores.value[teamId]) localScores.value[teamId] = {};
      localScores.value[teamId][holeNumber] = score;
      if (score !== originalScore) {
        if (!dirtyScores.value[teamId]) dirtyScores.value[teamId] = {};
        dirtyScores.value[teamId][holeNumber] = score;
      } else {
        clearDirtyScore(teamId, holeNumber);
      }
    }
  }

  function buildDirtyPayload(): TeamHoleScoreRequest[] {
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
    return payload;
  }

  function markAsPristine() {
    dirtyScores.value = {};
  }

  function syncFromRound(newRound: GetRoundByIdResponse) {
    const scoresMap: ScoreMap = {};
    for (const team of newRound.teams ?? []) {
      scoresMap[team.teamId] = {};
    }
    for (const score of newRound.scores ?? []) {
      if (!scoresMap[score.teamId]) scoresMap[score.teamId] = {};
      scoresMap[score.teamId][score.holeNumber] = score.score;
    }
    localScores.value = scoresMap;
    markAsPristine();
  }

  watch(round, syncFromRound, { immediate: true, deep: true });

  return {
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
  };
}
