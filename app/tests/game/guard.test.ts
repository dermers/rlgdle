import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { containsBlocked, randomLetters, secureRandom } from '../../src/game';
import { ALPHABET } from '../../src/game/letters';
import { blockedTerms, dataLines, excludedWords } from './support';

// Terms are referred to by their line in the list, so a failure never prints one.
const terms = blockedTerms().map((term, index) => ({ term, index }));

describe('containsBlocked', () => {
  it('catches every term at every position, in any case', () => {
    const missed = terms.filter(({ term }) => {
      for (let start = 0; start + term.length <= 5; start++) {
        for (const filler of ['Q', 'J']) {
          const roll = filler.repeat(start) + term + filler.repeat(5 - start - term.length);
          if (!containsBlocked(roll.toUpperCase()) || !containsBlocked(roll)) return true;
        }
      }
      return !containsBlocked(`qqqqqq${term}qqqqqq`);
    });
    expect(missed.map(({ index }) => index)).toEqual([]);
  });

  it('handles every length of term in the list', () => {
    expect(terms.every(({ term }) => /^[a-z]{3,5}$/.test(term))).toBe(true);
  });

  it('allows ordinary rolls, short text and gaps', () => {
    for (const text of ['QUEEN', 'SHAWN', 'LEVEL', '', 'A', '?????']) {
      expect(containsBlocked(text)).toBe(false);
    }
  });

  it('reads forwards only', () => {
    const backwards = terms.filter(({ term }) => containsBlocked([...term].reverse().join('')));
    expect(backwards.length).toBeLessThan(terms.length / 4);
  });

  it('does not join letters across a gap', () => {
    const split = terms.filter(({ term }) => containsBlocked(`${term[0]}?${term.slice(1)}`));
    // Splitting a term may leave a shorter blocked one behind, but most leave nothing.
    expect(split.length).toBeLessThan(terms.length / 4);
  });
});

describe('randomLetters', () => {
  it('redraws the whole roll when the first one is blocked', () => {
    const { term } = terms.find((entry) => entry.term.length === 5)!;
    const draws = [...`${term.toUpperCase()}QUEEN`].map((letter) => ALPHABET.indexOf(letter));
    expect(randomLetters(() => draws.shift()!)).toBe('QUEEN');
    expect(draws).toEqual([]);
  });

  it('allows an ordinary word that contains a blocked term, but not the same letters around it', () => {
    for (const word of readOrdinaryWords()) {
      expect(word).toMatch(/^[a-z]{5}$/);
      expect(containsBlocked(word), `${word} no longer needs to be listed`).toBe(true);
      const draws = [...word.toUpperCase()].map((letter) => ALPHABET.indexOf(letter));
      expect(randomLetters(() => draws.shift()!)).toBe(word.toUpperCase());
    }
    const draws = [...'QNIGHQUEEN'].map((letter) => ALPHABET.indexOf(letter));
    expect(randomLetters(() => draws.shift()!)).toBe('QUEEN');
  });

  it('returns five letters', () => {
    for (let i = 0; i < 200; i++) expect(randomLetters()).toMatch(/^[A-Z]{5}$/);
  });
});

describe('secureRandom', () => {
  it('stays in range and reaches every value', () => {
    const seen = new Set(Array.from({ length: 5000 }, () => secureRandom(26)));
    expect([...seen].sort((a, b) => a - b)).toEqual(Array.from({ length: 26 }, (_, i) => i));
  });

  it('draws again instead of favoring low values', () => {
    const original = crypto.getRandomValues;
    const values = [2 ** 32 - 1, 27];
    crypto.getRandomValues = ((array: Uint32Array) => {
      array[0] = values.shift()!;
      return array;
    }) as typeof crypto.getRandomValues;
    try {
      expect(secureRandom(26)).toBe(1);
      expect(values).toEqual([]);
    } finally {
      crypto.getRandomValues = original;
    }
  });
});

describe('word lists', () => {
  const words = [...dataLines('words.txt'), ...dataLines('everyday.txt').map((line) => line.split('\t')[0]!)];

  it('contain no blocked terms or excluded words', () => {
    const excluded = new Set([...excludedWords(), ...terms.map(({ term }) => term)]);
    const ordinary = new Set(readOrdinaryWords());
    const problems = words.filter(
      (word) => excluded.has(word) || (!ordinary.has(word) && terms.some(({ term }) => word.includes(term))),
    );
    expect(problems.length).toBe(0);
  });

  it('leave no readable blocked term in the files the site ships', () => {
    const folder = join(import.meta.dirname, '..', '..', 'src', 'generated');
    const ordinary = new Set(readOrdinaryWords());
    for (const file of readdirSync(folder)) {
      // Speed Dial's ID from before it was renamed. Saves hold it, and it is never shown.
      const text = readFileSync(join(folder, file), 'utf8').toLowerCase().replace('"flip-phone"', '').split(/[^a-z]+/);
      const found = terms.filter(({ term }) => text.some((word) => !ordinary.has(word) && word.includes(term)));
      expect(found.map(({ index }) => index), file).toEqual([]);
    }
  });
});
