import { describe, expect, it } from 'vitest';
import {
  createLanguageWords,
  LANGUAGES,
  packLanguages,
  type Language,
  type LanguageWords,
} from '../../src/game/languages';
import { encode, toNumbers } from '../../src/game/letters';
import { seededRandom } from './shared';

type Lists = Record<Language, string[]>;

const noWords = (): Lists => ({ es: [], fr: [], pt: [], de: [] });
const has = (words: LanguageWords, language: Language, word: string) =>
  words.has(language, encode(toNumbers(word)), word.length);

/** Every four- and five-letter string made from these letters. */
function everyString(letters: string): string[] {
  let strings = [''];
  const all: string[] = [];
  for (let length = 1; length <= 5; length++) {
    strings = strings.flatMap((start) => [...letters].map((letter) => start + letter));
    if (length >= 4) all.push(...strings);
  }
  return all;
}

/** Asks about every candidate, so that extra words show up as well as missing ones. */
function expectExactly(lists: Lists, candidates: readonly string[]) {
  const words = createLanguageWords(packLanguages(lists));
  for (const language of LANGUAGES) {
    const found = candidates.filter((word) => has(words, language, word));
    expect(found).toEqual(candidates.filter((word) => lists[language].includes(word)));
  }
}

/** A few letters only, so that words share beginnings and languages share words. */
function randomLists(seed: number): Lists {
  const random = seededRandom(seed);
  const lists = noWords();
  for (let i = 0; i < 5000; i++) {
    const word = Array.from({ length: 4 + random(2) }, () => 'abcmxyz'[random(7)]).join('');
    lists[LANGUAGES[random(LANGUAGES.length)]!].push(word);
  }
  return lists;
}

describe('language words', () => {
  it('reads back a small set exactly', () => {
    const lists: Lists = {
      es: ['aaaa', 'aaaaa', 'abzz'],
      fr: ['aaaa', 'zzzz', 'zzzzz'],
      pt: ['abza'],
      de: [],
    };
    expectExactly(lists, everyString('abz'));
  });

  it('reads back 5,000 random strings exactly', () => {
    expectExactly(randomLists(6), everyString('abcmxyz'));
  });

  it('packs a word in two languages once, under both', () => {
    const data = packLanguages({ ...noWords(), es: ['mabc', 'mabde'], de: ['mabc'] });
    expect(data).toEqual({ es: '0mabde', 'es de': '0mabc' });
  });

  it('writes each word as the letters it adds to the one before', () => {
    const data = packLanguages({ ...noWords(), pt: ['abce', 'abcd', 'abcde', 'xyzz'] });
    expect(data).toEqual({ pt: '0abcd4e3e0xyzz' });
  });

  it('has no words without data', () => {
    expect(packLanguages(noWords())).toEqual({});
    const words = createLanguageWords({});
    for (const language of LANGUAGES) expect(has(words, language, 'aaaa')).toBe(false);
  });

  it('packs the same whatever the order or repeats of the input', () => {
    const lists = randomLists(7);
    const shuffled = noWords();
    for (const language of LANGUAGES) {
      shuffled[language] = [...lists[language], ...lists[language].slice(0, 50)].reverse();
    }
    expect(JSON.stringify(packLanguages(shuffled))).toBe(JSON.stringify(packLanguages(lists)));
  });
});
