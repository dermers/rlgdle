import { describe, expect, it } from 'vitest';
import { BADGES, containsBlocked, RULESET_VERSION, scoreRoll } from '../../src/game';
import { decode, ROLL_COUNT } from '../../src/game/letters';
import { ids, seededRandom } from './support';

const letterBadges = new Set(BADGES.filter(({ group }) => group === 'letters').map(({ id }) => id));
/** The badges that don't count against Crickets, besides the letters. */
const counts = (id: string) => !letterBadges.has(id) && !['all-different', 'pair'].includes(id);
const BIGGER_HANDS = ['two-pair', 'three-of-a-kind', 'full-house', 'four-of-a-kind', 'five-of-a-kind'];

describe('Crickets', () => {
  it('goes to a roll with nothing else', () => {
    expect(ids('OAVNB').filter(counts)).toEqual(['crickets']);
  });

  it.each([
    ['QUEEN', 'real-word'],
    ['MCSLG', 'no-vowels'],
    ['VGEUG', 'leapfrog'],
  ])('is not given to %s, which has %s', (roll, other) => {
    expect(ids(roll)).toContain(other);
    expect(ids(roll)).not.toContain('crickets');
  });

  it('is earned exactly when a roll has only letter badges, All Different or Pair', () => {
    const random = seededRandom(1100);
    let rolls = 0;
    let crickets = 0;
    while (rolls < 20_000) {
      const roll = decode(random(ROLL_COUNT), 5);
      if (containsBlocked(roll)) continue;
      rolls++;
      const earned = ids(roll);
      const others = earned.filter((id) => id !== 'crickets' && counts(id));
      expect(earned.includes('crickets'), roll).toBe(others.length === 0);
      if (!earned.includes('crickets')) continue;
      crickets++;
      expect(earned.filter((id) => BIGGER_HANDS.includes(id)), roll).toEqual([]);
    }
    expect(crickets).toBeGreaterThan(0);
  }, 60_000);

  it('is the 218th badge, makes a dull roll Legendary, and is part of ruleset 3', () => {
    expect(BADGES).toHaveLength(218);
    expect(BADGES.filter(({ group }) => group === 'themes').at(-1)?.id).toBe('crickets');
    // The roll's tier, by rank. The badge's own tier goes by its odds.
    expect(scoreRoll('OAVNB').tier).toBe('legendary');
    expect(RULESET_VERSION).toBe(3);
  });
});
