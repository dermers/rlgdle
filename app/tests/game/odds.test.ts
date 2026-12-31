import { describe, expect, it } from 'vitest';
import { readDictionaryData } from '../../scripts/dictionary-data';
import { BADGES, badgeById, containsBlocked, earnedTier, scoreRoll } from '../../src/game';
import { CATALOG } from '../../src/game/badges';
import { createContext } from '../../src/game/context';
import type { Corrections } from '../../src/game/corrections';
import { createDictionary } from '../../src/game/dictionary';
import { createRollGuard } from '../../src/game/guard';
import { neighborKeys } from '../../src/game/keyboard';
import { ALPHABET, decode, lettersOf, ROLL_COUNT } from '../../src/game/letters';
import odds from '../../src/generated/odds.json';
import { ep, seededRandom } from './support';

const noWords = createDictionary({ words: '', everyday: '' });
const never: Corrections = { has: () => false, find: () => undefined };

/** Counts rolls where every pair of neighboring letters is allowed, building up letter by letter. */
function countByPairs(allows: (from: number, to: number, tile: number) => boolean): number {
  let endingIn = new Array<number>(26).fill(1);
  for (let tile = 1; tile < 5; tile++) {
    endingIn = endingIn.map((_, to) =>
      endingIn.reduce((sum, rolls, from) => (allows(from, to, tile) ? sum + rolls : sum), 0),
    );
  }
  return endingIn.reduce((sum, rolls) => sum + rolls, 0);
}

/** Counts rolls that have at least one of these pairs side by side. */
const countContaining = (...pairs: string[]) =>
  26 ** 5 -
  countByPairs((from, to) => !pairs.includes(ALPHABET.charAt(from) + ALPHABET.charAt(to)));

/** Counts rolls with no ABA in them, building up from the last two letters. */
function countWithoutHops(): number {
  // Rolls ending in a double letter, and rolls ending in two different ones.
  let doubles = 26;
  let others = 26 * 25;
  for (let length = 3; length <= 5; length++) {
    // After AB, the next letter can't be A, and B makes a double. After AA, anything goes.
    [doubles, others] = [doubles + others, doubles * 25 + others * 24];
  }
  return doubles + others;
}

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
  'opening-move': 13,
  'meet-the-maker': 1,
  'name-of-the-game': 1,
  // Three places for the pairs of pairs, less the rolls counted more than once.
  chorus: 3 * 26 ** 3 - 26 ** 2 - 26,
  'club-sandwich': 26 * 25 ** 2,
  'dancing-queen': 2 * 26 ** 3 - 26,
  zigzag: 2 * countByPairs((from, to, tile) => (tile % 2 === 1 ? from < to : from > to)),
  inchworm: countByPairs((from, to) => Math.abs(from - to) <= 1) - 26,
  'jumbled-straight': 22 * 120 - 44,
  'six-seven': 4 * 26 ** 3 - 3 * 26,
  'vowel-movement': 5 ** 3 * 21 ** 2,
  yodel: 5 ** 3 * (26 ** 2 + 2 * 21 * 26),
  'flip-phone': 6 * 3 ** 5 + 2 * 4 ** 5,
  cartwheel: 9 ** 2 * 7,
  'straight-edge': 15 ** 5,
  'curves-ahead': 11 ** 5,
  'more-than-one': 26 ** 4,
  'been-there': 26 ** 3,
  'happening-now': 26 ** 3,
  'even-better': 26 ** 3,
  'quite-frankly': 26 ** 3,
  'try-again': 26 ** 3,
  undone: 26 ** 3,
  'silent-partner': 5 * 26 ** 3,
  'quiet-please': countContaining('SH'),
  hopscotch: 26 ** 5 - countWithoutHops(),
  'googly-eyes': countContaining('OO'),
  snooze: 26 ** 5 - 25 ** 5 - 5 * 25 ** 4,
  // Rolls that never go down, less those that always climb and those that never move.
  staircase: countByPairs((from, to) => from <= to) - 65780 - 26,
  escalator: countByPairs((from, to) => from >= to) - 65780 - 26,
  'a-to-z': 26 ** 5 - 2 * 25 ** 5 + 24 ** 5,
  'grand-finale': 26 ** 4,
  'lone-consonant': 5 * 21 * 5 ** 4,
  // Three, four or five vowels, less the ways to fill those places with only one or two of them.
  'vowel-collector':
    10 * 21 ** 2 * (5 * 4 * 3) +
    5 * 21 * (5 ** 4 - 5 - 10 * (2 ** 4 - 2)) +
    (5 ** 5 - 5 - 10 * (2 ** 5 - 2)),
  'open-door': 5 ** 2 * 26 ** 3,
  'y-not': 21 ** 5 - 20 ** 5,
  'hugs-and-kisses': countContaining('XO', 'OX'),
  'quite-right': countContaining('QU'),
  'hole-in-one': 7 ** 5,
  'still-water': 9 ** 5,
  'dot-dot-dot': 4 ** 5,
  'dash-it-all': 3 ** 5,
  'report-card': 5 ** 5,
  'royal-flush': 120,
  'face-cards': 5 ** 5,
  'tic-tac-toe': 2 ** 5,
  'one-size-fits-all': 4 ** 5,
  'which-way': 4 ** 5,
  'player-one': 4 ** 5,
  'easy-street': 6 ** 5,
  'hard-mode': 10 ** 5,
  'even-stevens': 13 ** 5,
  'odd-squad': 13 ** 5,
  'hello-there': 1,
  'nothing-happens': 1,
  alpha: 26 ** 5 - 25 ** 5,
  zulu: 26 ** 5 - 25 ** 5,
  'bored-in-math': 9 ** 5,
  // All of B, L and T, or all of P, B and J, less the orders of B, L, T, P and J counted twice.
  'lunch-order': 2 * (26 ** 5 - 3 * 25 ** 5 + 3 * 24 ** 5 - 23 ** 5) - 120,
  'old-macdonald': 3 ** 5,
  snake: countByPairs((from, to) => neighborKeys(from).includes(to)),
  qwerty: 1,
  azerty: 1,
  colemak: 1,
  dvorak: 1,
  // Every order of the five letters but the right one.
  'spilled-qwerty': 119,
  'spilled-azerty': 119,
  'spilled-colemak': 119,
  'spilled-dvorak': 119,
};

describe('odds', () => {
  // The shipped counts leave out blocked rolls. Adding those back gives totals that can be worked out
  // by hand, which checks both the badge rules and the build.
  it('match hand-worked counts once blocked rolls are added back', () => {
    const isBlocked = createRollGuard(readDictionaryData());
    const counts: Record<string, number> = { ...odds.counts };
    let blocked = 0;
    for (let code = 0; code < ROLL_COUNT; code++) {
      const letters = lettersOf(code, 5);
      if (!isBlocked(letters)) continue;
      blocked++;
      const context = createContext(letters, noWords, never);
      for (const { id, test } of CATALOG) if (test(context)) counts[id]!++;
    }
    const measured = Object.fromEntries(Object.keys(CLOSED_FORMS).map((id) => [id, counts[id]]));
    expect(measured).toEqual(CLOSED_FORMS);
    expect(odds.allowed).toBe(ROLL_COUNT - blocked);
  }, 60_000);

  it('let the one-roll jackpot for the name of the game be rolled', () => {
    // The shipped counts leave out blocked rolls, so a count of one means the roll is allowed.
    expect((odds.counts as Record<string, number>)['name-of-the-game']).toBe(1);
    expect(ep('name-of-the-game')).toBe(ep('meet-the-maker'));
    expect(badgeById('name-of-the-game')?.tier).toBe('mythic');
  });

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

  it('make Real Word worth more than anything else in its group, and than Typo, Fat Finger and Swapped together', () => {
    const words = BADGES.filter(({ group, id }) => group === 'words' && id !== 'real-word');
    const realWord = ep('real-word');
    expect(words.filter((info) => info.ep >= realWord).map(({ id }) => id)).toEqual([]);
    expect(realWord).toBeGreaterThan(ep('typo') + ep('fat-finger') + ep('swapped'));
  });

  it('give the tier back from a saved EP', () => {
    for (const { id, ep, tier } of BADGES) expect(earnedTier(ep), id).toBe(tier);
  });

  it('give each badge the tier for its odds', () => {
    expect(badgeById('real-word')?.tier).toBe('epic');
    expect(badgeById('five-of-a-kind')?.tier).toBe('mythic');
    expect(badgeById('ping-pong')?.tier).toBe('legendary');
    expect(badgeById('climber')?.tier).toBe('rare');
    expect(badgeById('scrambled')?.tier).toBe('uncommon');
    expect(badgeById('alpha')?.tier).toBe('common');
  });
});
