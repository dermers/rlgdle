import { describe, expect, it } from 'vitest';
import { readDictionaryData } from '../../scripts/dictionary-data';
import { BADGES, badgeById, containsBlocked, scoreRoll } from '../../src/game';
import { CATALOG } from '../../src/game/badges';
import { createContext } from '../../src/game/context';
import type { Corrections } from '../../src/game/corrections';
import { createDictionary } from '../../src/game/dictionary';
import { createGuard } from '../../src/game/guard';
import { decode, lettersOf, ROLL_COUNT } from '../../src/game/letters';
import odds from '../../src/generated/odds.json';
import { seededRandom } from './support';

const noWords = createDictionary({ words: '', everyday: '' });
const never: Corrections = { has: () => false, find: () => undefined };

/** Exact counts over all 26^5 rolls, including blocked ones, worked out by hand. */
const CLOSED_FORMS: Record<string, number> = {
  'all-different': 26 * 25 * 24 * 23 * 22,
  pair: 26 * 10 * 25 * 24 * 23,
  'two-pair': 325 * 24 * 30,
  'three-of-a-kind': 26 * 10 * 25 * 24,
  'full-house': 6500,
  'four-of-a-kind': 26 * 5 * 25,
  'five-of-a-kind': 26,
  'double-letter': 26 ** 5 - 26 * 25 ** 4,
  bookends: 26 ** 4,
  palindrome: 17576,
  'ping-pong': 650,
  climber: 65780,
  slider: 65780,
  straight: 44,
  'even-steps': 144,
  'no-vowels': 21 ** 5,
  'lone-vowel': 5 * 5 * 21 ** 4,
  'say-it-out-loud': 21 ** 3 * 25,
  'all-vowels': 5 ** 5,
  'full-set': 120,
  'top-row': 10 ** 5,
  'home-row': 9 ** 5,
  'bottom-row': 7 ** 5,
  lefty: 15 ** 5,
  righty: 11 ** 5,
  'switch-hands': 15 ** 3 * 11 ** 2 + 15 ** 2 * 11 ** 3,
  'key-smash': 28,
  roman: 7 ** 5,
  'sheet-music': 7 ** 5,
  mirror: 11 ** 5,
  genome: 4 ** 5,
  'front-half': 13 ** 5,
  'back-half': 13 ** 5,
  'cheap-tiles': 10 ** 5,
  alpha: 26 ** 5 - 25 ** 5,
  zulu: 26 ** 5 - 25 ** 5,
};

describe('odds', () => {
  it('match hand-worked counts, and the number of allowed rolls', () => {
    const isBlocked = createGuard(readDictionaryData().blocked);
    let allowed = 0;
    const definitions = Object.keys(CLOSED_FORMS).map(
      (id) => CATALOG.find((definition) => definition.id === id)!,
    );
    const counts = definitions.map(() => 0);
    for (let code = 0; code < ROLL_COUNT; code++) {
      const letters = lettersOf(code, 5);
      if (!isBlocked(letters)) allowed++;
      const context = createContext(letters, noWords, never);
      for (let i = 0; i < definitions.length; i++) {
        if (definitions[i]!.test(context)) counts[i]!++;
      }
    }
    const measured = Object.fromEntries(definitions.map(({ id }, i) => [id, counts[i]]));
    expect(measured).toEqual(CLOSED_FORMS);
    expect(odds.allowed).toBe(allowed);
  }, 60_000);

  it('give each badge round(100 / probability) EP', () => {
    const counts: Record<string, number> = odds.counts;
    expect(Object.keys(counts)).toEqual(BADGES.map((info) => info.id));
    for (const { id, ep, probability } of BADGES) {
      expect(ep, id).toBe(Math.round((100 * odds.allowed) / counts[id]!));
      expect(probability, id).toBe(counts[id]! / odds.allowed);
    }
  });

  it('match how often a sample of rolls earns each badge', () => {
    const random = seededRandom(2026);
    const earned = new Map<string, number>();
    let sampled = 0;
    while (sampled < 2000) {
      const roll = decode(random(ROLL_COUNT), 5);
      if (containsBlocked(roll)) continue;
      sampled++;
      for (const { id } of scoreRoll(roll).badges) earned.set(id, (earned.get(id) ?? 0) + 1);
    }
    for (const { id, probability } of BADGES) {
      const expected = sampled * probability;
      const spread = Math.sqrt(expected * (1 - probability));
      const difference = Math.abs((earned.get(id) ?? 0) - expected);
      expect(difference, id).toBeLessThan(5 * spread + 2);
    }
  }, 60_000);

  it('give each badge the tier for its odds', () => {
    expect(badgeById('real-word')?.tier).toBe('epic');
    expect(badgeById('five-of-a-kind')?.tier).toBe('mythic');
    expect(badgeById('ping-pong')?.tier).toBe('legendary');
    expect(badgeById('climber')?.tier).toBe('rare');
    expect(badgeById('scrambled')?.tier).toBe('uncommon');
    expect(badgeById('alpha')?.tier).toBe('common');
  });
});
