import { describe, it, expect } from 'vitest';
import {
  assignRandomTeams,
  buildEmptyTeamSlots,
  computeThreePersonTeamOptions,
} from '../useRoundTeamBuilder';

describe('useRoundTeamBuilder pure helpers', () => {
  it('computes valid 3-person team options for even and odd player counts', () => {
    expect(computeThreePersonTeamOptions(6)).toEqual([0, 2]);
    expect(computeThreePersonTeamOptions(7)).toEqual([1]);
    expect(computeThreePersonTeamOptions(8)).toEqual([0, 2]);
    expect(computeThreePersonTeamOptions(9)).toEqual([1, 3]);
    expect(computeThreePersonTeamOptions(2)).toEqual([0]);
  });

  it('builds team slots and rejects fewer than 6 players or invalid remainders', () => {
    expect(buildEmptyTeamSlots(5, 0).error).toContain('at least 6');
    expect(buildEmptyTeamSlots(6, 1).error).toContain('cannot form pairs');

    const valid = buildEmptyTeamSlots(7, 1);
    expect(valid.error).toBeNull();
    expect(valid.teams.map((t) => t.golferIdsInTeam.length)).toEqual([3, 2, 2]);
  });

  it('assigns every player to exactly one team slot when randomizing', () => {
    const playerIds = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];
    const { teams } = buildEmptyTeamSlots(7, 1);
    const randomized = assignRandomTeams(playerIds, teams, () => 0.5);
    const assigned = randomized.flatMap((t) => t.golferIdsInTeam);
    expect(assigned).toHaveLength(7);
    expect(new Set(assigned)).toEqual(new Set(playerIds));
  });
});
