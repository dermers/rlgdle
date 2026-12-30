import { encode, stringKey, toNumbers } from './letters';

/** The word lists as shipped: lowercase words separated by spaces. */
export interface DictionaryData {
  /** Valid words of two to five letters, apart from the everyday ones, so that none ship twice. */
  words: string;
  /** Familiar words of four to six letters, most common first, then alphabetical. */
  everyday: string;
  /** Blocked terms as string keys; see `stringKey`. */
  blocked: readonly number[];
  /** Five-letter words, as codes, that may be rolled although they contain a blocked term. */
  ordinary: readonly number[];
}

export interface Dictionary {
  isWord(code: number, length: number): boolean;
  /** Whether these five letters can be rearranged into a word (or already are one). */
  hasAnagram(letters: readonly number[]): boolean;
  /** The most familiar word made from these five letters. */
  anagram(letters: readonly number[]): string | undefined;
  /** Familiar words, most common first. A word's place in this list is its rank. */
  everyday: readonly string[];
  /** Rank by string key. */
  everydayRanks: ReadonlyMap<number, number>;
}

const keyOf = (word: string) => stringKey(encode(toNumbers(word)), word.length);

function sortedCode(letters: readonly number[]): number {
  return encode([...letters].sort((a, b) => a - b));
}

export function createDictionary(data: Pick<DictionaryData, 'words' | 'everyday'>): Dictionary {
  const words = data.words.split(' ');
  const everyday = data.everyday.split(' ');
  const wordKeys = new Set(
    [...words, ...everyday.filter((word) => word.length <= 5)].map(keyOf),
  );
  const everydayRanks = new Map(everyday.map((word, rank) => [keyOf(word), rank]));

  // Everyday words come first so that each set of letters keeps its most familiar word.
  const anagrams = new Map<number, string>();
  for (const word of [...everyday, ...words]) {
    if (word.length !== 5) continue;
    const code = sortedCode(toNumbers(word));
    if (!anagrams.has(code)) anagrams.set(code, word);
  }

  return {
    isWord: (code, length) => wordKeys.has(stringKey(code, length)),
    hasAnagram: (letters) => anagrams.has(sortedCode(letters)),
    anagram: (letters) => anagrams.get(sortedCode(letters)),
    everyday,
    everydayRanks,
  };
}

