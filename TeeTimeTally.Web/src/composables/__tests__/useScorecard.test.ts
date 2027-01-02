import { describe, it, expect } from 'vitest';
import {
  calculateTeamScores,
  findSkinWinnersByHole,
  findSoloLeaderTeamId,
  findTiedTeamIds,
} from '../useScorecard';

describe('useScorecard pure helpers', () => {
  it('calculates front, back, and total scores accurately', () => {
    const scores = {
      t1: { 1: 4, 2: 3, 10: 5, 18: 4 },
      t2: { 1: 5, 9: 4, 11: 4 },
    };
    const totals = calculateTeamScores(['t1', 't2'], scores);
    expect(totals.t1).toEqual({ front: 7, back: 9, total: 16 });
    expect(totals.t2).toEqual({ front: 9, back: 4, total: 13 });
  });

  it('identifies tied teams and solo leader only on Completed or Finalized rounds', () => {
    const tiedTotals = {
      t1: { front: 35, back: 35, total: 70 },
      t2: { front: 34, back: 36, total: 70 },
      t3: { front: 37, back: 36, total: 73 },
    };
    expect(findTiedTeamIds('InProgress', tiedTotals).size).toBe(0);
    expect([...findTiedTeamIds('Finalized', tiedTotals)]).toEqual(['t1', 't2']);
    expect(findSoloLeaderTeamId('Finalized', tiedTotals)).toBeNull();

    const soloTotals = {
      t1: { front: 34, back: 35, total: 69 },
      t2: { front: 35, back: 35, total: 70 },
    };
    expect(findTiedTeamIds('Completed', soloTotals).size).toBe(0);
    expect(findSoloLeaderTeamId('Completed', soloTotals)).toBe('t1');
  });

  it('detects unique hole skin winners and ignores ties or single-team holes', () => {
    const scores = {
      t1: { 1: 3, 2: 4, 3: 4 },
      t2: { 1: 4, 2: 4 },
    };
    const winners = findSkinWinnersByHole(['t1', 't2'], scores);
    expect(winners[1]).toBe('t1');
    expect(winners[2]).toBeNull();
    expect(winners[3]).toBeNull();
  });
});
