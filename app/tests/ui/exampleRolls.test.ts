import { describe, expect, it } from 'vitest';
import { containsBlocked, scoreRoll } from '../../src/game';
import { EXAMPLE_LETTERS, exampleFor } from '../../src/ui/exampleRolls';
import { isBigTier } from '../../src/ui/tiers';

describe('example rolls', () => {
  it('are allowed, and mix big rolls with ordinary ones', () => {
    const tiers = EXAMPLE_LETTERS.map((letters) => scoreRoll(letters).tier);
    expect(EXAMPLE_LETTERS.filter(containsBlocked)).toEqual([]);
    expect(tiers.filter((tier) => tier === 'common').length).toBeGreaterThanOrEqual(3);
    expect(tiers.filter(isBigTier).length).toBeGreaterThanOrEqual(3);
  });

  it('change every day and come round again', () => {
    const days = Array.from({ length: EXAMPLE_LETTERS.length + 1 }, (_, i) => `2027-01-${String(i + 1).padStart(2, '0')}`);
    const shown = days.map(exampleFor);
    expect(new Set(shown).size).toBe(EXAMPLE_LETTERS.length);
    expect(shown.at(-1)).toBe(shown[0]);
  });

  it('still has one when the day is unknown', () => {
    expect(EXAMPLE_LETTERS).toContain(exampleFor(undefined));
  });
});
