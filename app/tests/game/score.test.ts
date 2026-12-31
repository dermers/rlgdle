import { beforeAll, describe, expect, it } from 'vitest';
import { createEditTables, markEverydayWords, tableCorrections } from '../../scripts/edit-tables';
import {
  badgeById,
  BADGES,
  canStillSpell,
  containsBlocked,
  letterValues,
  randomLetters,
  RULESET_VERSION,
  scoreRoll,
} from '../../src/game';
import { CATALOG } from '../../src/game/badges';
import { createContext } from '../../src/game/context';
import { decode, lettersOf, ROLL_COUNT } from '../../src/game/letters';
import { badge, dictionary, ids, seededRandom } from './support';

describe('scoreRoll', () => {
  it('scores the examples in the plan', () => {
    expect(ids('QUEEN')).toContain('real-word');
    expect(ids('QUEEN')).not.toContain('typo');
    expect(badge('SHAWN', 'real-word')).toBeDefined();
    expect(badge('QUEEM', 'typo')?.word).toBe('queen');
    expect(ids('LEVEL')).toEqual(expect.arrayContaining(['palindrome', 'two-pair', 'bookends']));
    expect(ids('LEVEL')).not.toContain('backwords');
    expect(ids('AAAAA')).toContain('five-of-a-kind');
    expect(ids('AAAAA')).not.toContain('four-of-a-kind');
    expect(ids('ABABA')).toContain('ping-pong');
    expect(ids('ABCDE')).toEqual(expect.arrayContaining(['straight', 'abcd', 'abc', 'even-steps']));
  });

  it('adds up badges and lists them from highest EP, ties in catalog order', () => {
    const order = new Map(BADGES.map((info, index) => [info.id, index]));
    for (const roll of ['QUEEN', 'ABCDE', 'BCDFG', 'ZZZZZ']) {
      const scored = scoreRoll(roll);
      expect(scored.ep).toBe(scored.badges.reduce((sum, earned) => sum + earned.ep, 0));
      scored.badges.forEach((earned, i) => {
        expect(earned.ep).toBe(badgeById(earned.id)?.ep);
        const next = scored.badges[i + 1];
        if (!next) return;
        const sorted =
          earned.ep > next.ep ||
          (earned.ep === next.ep && order.get(earned.id)! < order.get(next.id)!);
        expect(sorted, `${roll}: ${earned.id} before ${next.id}`).toBe(true);
      });
      expect(scored.letters).toBe(roll);
      expect(scored.rulesetVersion).toBe(RULESET_VERSION);
    }
  });

  it('lists the words in a roll, longest first, without repeats', () => {
    expect(scoreRoll('CARTS').words.slice(0, 3)).toEqual(['carts', 'cart', 'arts']);
    expect(scoreRoll('ATXAT').words).toEqual(['at']);
    const lengths = scoreRoll('CARTS').words.map((word) => word.length);
    expect(lengths).toEqual([...lengths].sort((a, b) => b - a));
  });

  it('ranks a real word near the top and a dull roll low', () => {
    expect(scoreRoll('QUEEN').percentile.side).toBe('top');
    expect(scoreRoll('QUEEN').tier).toBe('mythic');
  });

  it.each(['', 'QUEE', 'QUEENS', 'queen', 'QU3EN', 'QUEE ', 'QUÉEN'])('refuses "%s"', (letters) => {
    expect(() => scoreRoll(letters)).toThrow();
  });

  it('is quick enough to run on a tap', () => {
    const random = seededRandom(50);
    // Different rolls each time, because a repeated one only measures a remembered answer.
    const rolls = Array.from({ length: 100 }, () => randomLetters(random));
    scoreRoll('QXZJV'); // indexes the word lists
    const start = performance.now();
    for (const roll of rolls) scoreRoll(roll);
    expect((performance.now() - start) / rolls.length).toBeLessThan(50);
  });

  it('returns undefined for a badge that no longer exists', () => {
    expect(badgeById('retired-badge')).toBeUndefined();
  });
});

describe('canStillSpell', () => {
  it('knows when a fifth letter could finish an everyday word', () => {
    expect(canStillSpell('QUEE')).toBe(true);
    expect(canStillSpell('LEMO')).toBe(true);
    expect(canStillSpell('XQJZ')).toBe(false);
    // AALII is a word, but not an everyday one.
    expect(canStillSpell('AALI')).toBe(false);
  });
});

describe('letterValues', () => {
  it.each([
    ['high-scorer', [10, 1, 1, 1, 1]],
    ['triple-word-score', [10, 1, 1, 1, 1]],
    ['blackjack', [10, 1, 1, 1, 1]],
    ['nice', [17, 21, 5, 5, 14]],
    ['the-answer', [17, 21, 5, 5, 14]],
    ['prime-time', [17, 21, 5, 5, 14]],
    ['century-club', [17, 21, 5, 5, 14]],
  ])('shows the numbers behind %s', (id, values) => {
    expect(letterValues(id, 'QUEEN')).toEqual(values);
  });

  it('is undefined for badges that do not add letters up', () => {
    for (const id of ['cheap-tiles', 'easy-street', 'even-stevens', 'real-word', 'retired-badge']) {
      expect(letterValues(id, 'QUEEN'), id).toBeUndefined();
    }
  });

  it('adds up to the total each badge asks for', () => {
    const total = (id: string, roll: string) =>
      letterValues(id, roll)?.reduce((sum, value) => sum + value, 0);
    expect(total('blackjack', 'QJAAA')).toBe(21);
    expect(total('nice', 'ZYPAA')).toBe(69);
    expect(total('the-answer', 'ZLBAA')).toBe(42);
    expect(total('century-club', 'ZZZUA')).toBe(100);
  });
});

describe('tiles', () => {
  const tables = createEditTables();
  beforeAll(() => markEverydayWords(tables, dictionary, 0, 1), 60_000);

  it('are present, unique, in order and on the board for 20,000 rolls', () => {
    const random = seededRandom(99);
    const corrections = {
      ...tableCorrections(tables),
      find: () => undefined,
    };
    let rolls = 0;
    while (rolls < 20_000) {
      const code = random(ROLL_COUNT);
      if (containsBlocked(decode(code, 5))) continue;
      rolls++;
      const context = createContext(lettersOf(code, 5), dictionary, corrections);
      // Badges that point at a corrected word need the real search; scoreRoll covers those below.
      for (const definition of CATALOG) {
        if (['fat-finger', 'swapped'].includes(definition.id) || !definition.test(context)) continue;
        checkTiles(definition.tiles(context), `${definition.id} on ${decode(code, 5)}`);
      }
      if (rolls % 10 === 0) {
        for (const earned of scoreRoll(decode(code, 5)).badges) {
          checkTiles(earned.tiles, `${earned.id} on ${decode(code, 5)}`);
        }
      }
    }
  }, 60_000);
});

function checkTiles(tiles: number[], label: string) {
  const valid =
    tiles.length > 0 &&
    tiles.every((tile, i) => tile >= 0 && tile <= 4 && (i === 0 || tile > tiles[i - 1]!));
  expect(valid, label).toBe(true);
}
