import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readDictionaryData } from '../../scripts/dictionary-data';
import { scoreRoll, shiftSteps, wordPoints } from '../../src/game';
import { CATALOG } from '../../src/game/badges';
import { createContext } from '../../src/game/context';
import type { Corrections } from '../../src/game/corrections';
import { createDictionary } from '../../src/game/dictionary';
import { forEachEdit } from '../../src/game/edits';
import { PHONE_KEY } from '../../src/game/keyboard';
import { LANGUAGES } from '../../src/game/languages';
import { ALPHABET, decode, encode, stringKey, toNumbers } from '../../src/game/letters';
import { poemBank } from '../../src/play/poem';
import { badge, dataLines, dictionary, ids, seededRandom } from './support';

/** The badges for a hidden word and for a whole roll, by language. */
const LANGUAGE_BADGES = {
  es: ['por-favor', 'fiesta'],
  fr: ['ooh-la-la', 'magnifique'],
  pt: ['bom-dia', 'maravilha'],
  de: ['wunderbar', 'sehr-gut'],
} as const;
const everydayFives = dictionary.everyday.filter((word) => word.length === 5);

describe('language badges', () => {
  it('gives both badges to a word that has a shorter one inside', () => {
    expect(badge('LUNAS', 'por-favor')?.word).toBe('luna');
    expect(badge('LUNAS', 'fiesta')?.word).toBe('lunas');
  });

  it('names and lights the word on the left when a roll hides two', () => {
    // LUNA and UNAS are both Spanish.
    expect(badge('LUNAS', 'por-favor')).toMatchObject({ word: 'luna', tiles: [0, 1, 2, 3] });
    expect(badge('XUNAS', 'por-favor')).toMatchObject({ word: 'unas', tiles: [1, 2, 3, 4] });
  });

  it('gives a badge for each language that has the word', () => {
    expect(ids('AMORX')).toEqual(expect.arrayContaining(['por-favor', 'bom-dia', 'wunderbar']));
    expect(ids('AMORX')).not.toContain('ooh-la-la');
  });

  it.each(LANGUAGES)('names the %s words in its list and offers them for a poem', (language) => {
    const random = seededRandom(8);
    const words = dataLines(`languages/${language}.txt`);
    const [hidden, whole] = LANGUAGE_BADGES[language];
    for (let i = 0; i < 300; i++) {
      const word = words[random(words.length)]!;
      const id = word.length === 5 ? whole : hidden;
      const roll = word.toUpperCase().padEnd(5, 'X');
      const scored = scoreRoll(roll);
      expect(scored.badges.find((earned) => earned.id === id)?.word, roll).toBe(word);
      expect(poemBank({ ...scored, day: '2026-12-31', poem: [] }).words, roll).toContain(word);
    }
  });
});

describe('look-alike badges', () => {
  it('never suggest two different words that are one change away', () => {
    const random = seededRandom(9);
    const suggesting = ['typo', 'swapped', 'fat-finger', 'wrong-number', 'secret-decoder'];
    const sameKey = (letter: number) =>
      PHONE_KEY.flatMap((key, other) => (key === PHONE_KEY[letter] ? [other] : []));
    let together = 0;
    let different = 0;
    for (let i = 0; i < 3000; i++) {
      const letters = toNumbers(everydayFives[random(everydayFives.length)]!);
      const at = random(5);
      if (i % 3 === 0) {
        // Every letter one step along the alphabet.
        letters.forEach((letter, tile) => (letters[tile] = (letter + 1) % 26));
      } else {
        // One wrong letter, half of the time from the same phone key.
        const choices = i % 3 === 1 ? sameKey(letters[at]!) : [...ALPHABET].map((_, n) => n);
        letters[at] = choices[random(choices.length)]!;
      }
      const near = new Set<number>();
      forEachEdit(encode(letters), 5, 4, 6, (code, length) => near.add(stringKey(code, length)));

      const roll = decode(encode(letters), 5);
      const named = scoreRoll(roll).badges.flatMap(({ id, word }) =>
        suggesting.includes(id) && word ? [word] : [],
      );
      const nearWords = named.filter((word) =>
        near.has(stringKey(encode(toNumbers(word)), word.length)),
      );
      expect(new Set(nearWords).size, roll).toBeLessThanOrEqual(1);
      if (named.length > 1) together++;
      if (new Set(named).size > 1) different++;
    }
    expect(together).toBeGreaterThan(300);
    expect(different).toBeGreaterThan(50);
  }, 60_000);

  it('name nothing when the only match is one change away and Typo names another word', () => {
    // CLICK dials the same number, but Typo already suggests CLUCK.
    expect(badge('CLHCK', 'typo')?.word).toBe('cluck');
    expect(badge('CLHCK', 'wrong-number')).toBeDefined();
    expect(badge('CLHCK', 'wrong-number')).not.toHaveProperty('word');
  });

  it('are never given to a real word', () => {
    const never: Corrections = { has: () => false, find: () => undefined };
    const badges = CATALOG.filter(({ id }) => ['wrong-number', 'secret-decoder'].includes(id));
    expect(badges).toHaveLength(2);
    const words = [...everydayFives, ...dataLines('words.txt').filter((word) => word.length === 5)];
    const wrong = words.filter((word) => {
      const roll = createContext(toNumbers(word), dictionary, never);
      return badges.some(({ test }) => test(roll));
    });
    expect(wrong.length).toBe(0);
  });
});

describe('language data', () => {
  it.each(LANGUAGES)('has every %s word in the list', (language) => {
    const missing = dataLines(`languages/${language}.txt`).filter(
      (word) => !dictionary.languages.has(language, encode(toNumbers(word)), word.length),
    );
    expect(missing.length).toBe(0);
  });

  it('may be left out', () => {
    const { words, everyday } = readDictionaryData();
    const { languages } = createDictionary({ words, everyday });
    expect(LANGUAGES.filter((language) => languages.has(language, encode(toNumbers('hola')), 4))).toEqual([]);
  });

  it('adds less than 50 KB to the download', () => {
    const packed = JSON.stringify(readDictionaryData().languages);
    expect(packed.length).toBeGreaterThan(10_000);
    expect(gzipSync(packed).length).toBeLessThan(50_000);
  });
});

it('offers what the badge cards need to describe a word', () => {
  expect(wordPoints('zebra')).toBe(16);
  expect(shiftSteps('BQQMF', 'apple')).toBe(-1);
});
