import { describe, expect, it } from 'vitest';
import type { RollRecord } from '../../src/play';
import { bestLine, collectionLine, litPieces, scrapLine, splitBadges, teaserWords, wordMoment } from '../../src/ui/result';
import { record } from './fakes';

const day = (n: number) => `2026-12-${String(n).padStart(2, '0')}`;
const withEp = (...eps: number[]): RollRecord[] => eps.map((ep, i) => ({ ...record('XDJYN', day(i + 1)), ep }));

describe('personal best line', () => {
  const lineFor = (...eps: number[]) => {
    const rolls = withEp(...eps);
    return bestLine({ schema: 1, rolls }, rolls.at(-1)!);
  };
  it.each([
    [[10], 'Your first roll is in the books.'],
    [[10, 20], 'Your best roll yet!'],
    [[20, 10, 20], 'Ties your best roll.'],
    [[20, 10], 'Your 2nd best roll of 2.'],
    [[50, 40, 30], 'Your 3rd best roll of 3.'],
    [[50, 40, 30, 20], 'Your 4th best roll of 4.'],
    [[50, 40, 30, 20, 10], 'Your 5th best roll of 5.'],
    [[50, 40, 30, 20, 10, 5], undefined],
  ])('%j', (eps, expected) => expect(lineFor(...(eps as number[]))).toBe(expected));
});

describe('collection line', () => {
  it('counts new badges and everything found', () => {
    expect(collectionLine({ fresh: 1, found: 73, total: 192 })).toBe('1 new badge. 73 of 192 found.');
    expect(collectionLine({ fresh: 2, found: 73, total: 192 })).toBe('2 new badges. 73 of 192 found.');
    expect(collectionLine({ fresh: 0, found: 73, total: 192 })).toBe('73 of 192 badges found.');
  });
});

describe('scrap line', () => {
  it('stays the same for a day and varies between days', () => {
    expect(scrapLine(day(3))).toBe(scrapLine(day(3)));
    expect(new Set(Array.from({ length: 12 }, (_, i) => scrapLine(day(i + 1)))).size).toBeGreaterThan(3);
  });
});

describe('splitting badges', () => {
  it('puts letters in tile order, once each, and leaves the rest as they were', () => {
    const roll = record('LEVEL', day(1));
    const { letters, patterns } = splitBadges(roll);
    expect(letters.map(({ id }) => id)).toEqual(['lima', 'echo', 'victor']);
    expect(letters.map(({ tiles }) => tiles[0])).toEqual([0, 1, 2]);
    expect(patterns).toEqual(roll.badges.filter((badge) => !letters.includes(badge)));
    expect(letters.length + patterns.length).toBe(roll.badges.length);
  });
});

describe('word moment', () => {
  it('lights the longest word of three or more letters', () => {
    expect(wordMoment(record('QUEEN', day(1)))).toEqual([0, 1, 2, 3, 4]);
    expect(wordMoment(record('XBOAT', day(1)))).toEqual([1, 2, 3, 4]);
  });
  it('ignores two-letter words', () => {
    const roll = record('XXDOX', day(1));
    expect(wordMoment({ ...roll, words: ['do', 'ox'] })).toEqual([]);
  });
});

describe('poem teaser', () => {
  it('offers three different words, the same ones every time', () => {
    const roll = record('QUEEN', day(1));
    const words = teaserWords(roll);
    expect(new Set(words).size).toBe(3);
    expect(teaserWords(roll)).toEqual(words);
  });
});

describe('letters a badge lit', () => {
  it('are split where there is a gap', () => {
    expect(litPieces('CAXNY', [0, 1, 3, 4])).toEqual(['CA', 'NY']);
    expect(litPieces('XMINX', [1, 2, 3])).toEqual(['MIN']);
  });
});
