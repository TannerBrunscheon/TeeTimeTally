import { computed, ref, watch, type Ref } from 'vue';
import type { GroupMember, TeamDefinitionRequest } from '@/models';

export function computeThreePersonTeamOptions(numPlayers: number): number[] {
  if (numPlayers < 3) return [0];
  const max = Math.floor(numPlayers / 3);
  const options: number[] = [];
  for (let i = 0; i <= max; i++) {
    if (numPlayers - i * 3 >= 0 && (numPlayers - i * 3) % 2 === 0) {
      options.push(i);
    }
  }
  return options;
}

export function buildEmptyTeamSlots(
  numPlayers: number,
  numThreePersonTeams: number,
): { teams: TeamDefinitionRequest[]; error: string | null } {
  if (numPlayers < 6) {
    return { teams: [], error: 'Please select at least 6 players to form teams.' };
  }

  const remaining = numPlayers - numThreePersonTeams * 3;
  if (remaining < 0 || remaining % 2 !== 0) {
    return {
      teams: [],
      error: `${numThreePersonTeams} team(s) of 3 leaves ${remaining} player(s), which cannot form pairs.`,
    };
  }

  const teams: TeamDefinitionRequest[] = [];
  let teamNumber = 1;
  for (let i = 0; i < numThreePersonTeams; i++) {
    teams.push({ teamNameOrNumber: `Team ${teamNumber++}`, golferIdsInTeam: Array(3).fill('') });
  }
  for (let i = 0; i < remaining / 2; i++) {
    teams.push({ teamNameOrNumber: `Team ${teamNumber++}`, golferIdsInTeam: Array(2).fill('') });
  }
  return { teams, error: null };
}

export function assignRandomTeams(
  playerIds: string[],
  currentTeams: TeamDefinitionRequest[],
  randomFn: () => number = Math.random,
): TeamDefinitionRequest[] {
  const shuffled = [...playerIds];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  let idx = 0;
  return currentTeams.map((team) => ({
    ...team,
    golferIdsInTeam: team.golferIdsInTeam.map(() => shuffled[idx++] ?? ''),
  }));
}

export function useRoundTeamBuilder(
  groupMembers: Ref<GroupMember[]>,
  selectedGolferIds: Ref<string[]>,
  errorMessage: Ref<string | null>,
) {
  const teams = ref<TeamDefinitionRequest[]>([]);
  const numberOfThreePersonTeams = ref(0);

  const selectedGolfers = computed(() =>
    groupMembers.value.filter((m) => selectedGolferIds.value.includes(m.golferId)),
  );

  const unassignedGolfers = computed(() => {
    const assigned = new Set(teams.value.flatMap((t) => t.golferIdsInTeam));
    return selectedGolfers.value.filter((g) => !assigned.has(g.golferId));
  });

  const threePersonTeamOptions = computed(() =>
    computeThreePersonTeamOptions(selectedGolferIds.value.length),
  );

  const areTeamsValid = computed(() => {
    if (selectedGolfers.value.length < 6 || teams.value.length === 0) return false;
    const assigned = teams.value.flatMap((t) => t.golferIdsInTeam);
    return assigned.length === selectedGolfers.value.length && !assigned.includes('');
  });

  function availableOptionsFor(currentGolferIdInSlot: string): GroupMember[] {
    const options = [...unassignedGolfers.value];
    if (currentGolferIdInSlot && !options.some((g) => g.golferId === currentGolferIdInSlot)) {
      const current = selectedGolfers.value.find((g) => g.golferId === currentGolferIdInSlot);
      if (current) {
        options.push(current);
        options.sort((a, b) => a.fullName.localeCompare(b.fullName));
      }
    }
    return options;
  }

  function prepareTeamSlots() {
    errorMessage.value = null;
    const result = buildEmptyTeamSlots(selectedGolferIds.value.length, numberOfThreePersonTeams.value);
    if (result.error) {
      errorMessage.value = result.error;
    }
    teams.value = result.teams;
  }

  function randomizeTeams() {
    if (selectedGolferIds.value.length < 6) return;

    const currentSlotCount = teams.value.reduce((sum, t) => sum + t.golferIdsInTeam.length, 0);
    if (teams.value.length === 0 || currentSlotCount !== selectedGolferIds.value.length) {
      prepareTeamSlots();
    }
    if (teams.value.length === 0) return;

    teams.value = assignRandomTeams(selectedGolferIds.value, teams.value);
  }

  function resetTeams() {
    teams.value = [];
  }

  watch(selectedGolferIds, (newSelection) => {
    const numPlayers = newSelection.length;
    if (!threePersonTeamOptions.value.includes(numberOfThreePersonTeams.value)) {
      numberOfThreePersonTeams.value = numPlayers % 2 !== 0 && numPlayers >= 3 ? 1 : 0;
    }
    teams.value = [];
  });

  return {
    teams,
    numberOfThreePersonTeams,
    selectedGolfers,
    unassignedGolfers,
    threePersonTeamOptions,
    areTeamsValid,
    availableOptionsFor,
    prepareTeamSlots,
    randomizeTeams,
    resetTeams,
  };
}
