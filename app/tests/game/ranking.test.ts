import { describe, expect, it } from 'vitest';
import rankingData from '../../src/generated/ranking.json';
import { buildRanking, percentLabel, rankRoll } from '../../src/game/ranking';

describe('percentLabel', () => {
  it.each([
    [1, 1000, '0.1'],
    [3051, 1_000_000, '0.31'],
    [3000, 1_000_000, '0.3'],
    [1, 100, '1'],
    [10_001, 1_000_000, '1.1'],
    [9_999, 1_000_000, '1'],
    [99_500, 1_000_000, '10'],
    [100_001, 1_000_000, '11'],
    [50, 100, '50'],
    [100, 100, '100'],
    [1, 11_000_000, '0.0000091'],
  ])('shows %i of %i as %s%%', (part, whole, label) => {
    expect(percentLabel(part, whole)).toBe(label);
  });
});

describe('rankRoll', () => {
  // 1000 rolls worth 1 to 1000 EP, so a roll worth n has 1001 - n rolls at or above it.
  const ranking = buildRanking(Int32Array.from({ length: 1000 }, (_, i) => i + 1));

  it.each([
    [1000, 'mythic', 'top', '0.1'],
    [991, 'mythic', 'top', '1'],
    [990, 'legendary', 'top', '1.1'],
    [951, 'legendary', 'top', '5'],
    [950, 'epic', 'top', '5.1'],
    [901, 'epic', 'top', '10'],
    [900, 'rare', 'top', '11'],
    [751, 'rare', 'top', '25'],
    [750, 'uncommon', 'top', '26'],
    [501, 'uncommon', 'top', '50'],
    [500, 'common', 'bottom', '50'],
    [11, 'common', 'bottom', '1.1'],
    [10, 'scrap', 'bottom', '1'],
    [1, 'scrap', 'bottom', '0.1'],
  ])('%i EP is %s, %s %s%%', (ep, tier, side, percent) => {
    expect(rankRoll(ranking, ep)).toEqual({ tier, percentile: { side, percent } });
  });

  it('gives tied rolls the same rank', () => {
    const tied = buildRanking(Int32Array.from([1, 1, 1, 1, 1, 1, 2, 2, 2, 3]));
    expect(rankRoll(tied, 2).percentile).toEqual({ side: 'top', percent: '40' });
  });

  it('never shows more than 50% on either side', () => {
    const tied = buildRanking(Int32Array.from([1, 1, 1, 1, 1, 1, 2, 2, 2, 3]));
    expect(rankRoll(tied, 1)).toEqual({
      tier: 'common',
      percentile: { side: 'bottom', percent: '50' },
    });
    for (const [, side, percent] of rankingData.labels) {
      expect(Number(percent), `${side} ${percent}`).toBeLessThanOrEqual(50);
    }
  });
});
