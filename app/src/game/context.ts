import type { Corrections } from './corrections';
import type { Dictionary } from './dictionary';
import { encode } from './letters';

/** Everything the badge rules need to know about one roll. */
export interface RollContext {
  /** Five numbers, 0 (A) to 25 (Z). */
  letters: readonly number[];
  code: number;
  /** How many times each different letter appears, highest first: [2, 1, 1, 1] for a pair. */
  groups: readonly number[];
  /** Alphabet distance from each letter to the next: four numbers. */
  steps: readonly number[];
  /** For each length, the positions where a word starts. */
  wordStarts: Readonly<Record<WordLength, readonly number[]>>;
  isWord: boolean;
  dictionary: Dictionary;
  corrections: Corrections;
}

export type WordLength = 2 | 3 | 4 | 5;

export function createContext(
  letters: readonly number[],
  dictionary: Dictionary,
  corrections: Corrections,
): RollContext {
  const wordStarts: Record<WordLength, number[]> = { 2: [], 3: [], 4: [], 5: [] };
  for (const length of [2, 3, 4, 5] as const) {
    for (let start = 0; start + length <= 5; start++) {
      if (dictionary.isWord(encode(letters, start, length), length)) wordStarts[length].push(start);
    }
  }
  const [a, b, c, d, e] = letters as [number, number, number, number, number];
  return {
    letters,
    code: encode(letters),
    groups: groupSizes(letters),
    steps: [b - a, c - b, d - c, e - d],
    wordStarts,
    isWord: wordStarts[5].length > 0,
    dictionary,
    corrections,
  };
}

function groupSizes(letters: readonly number[]): number[] {
  const sizes: number[] = [];
  letters.forEach((letter, index) => {
    if (letters.indexOf(letter) !== index) return;
    let size = 0;
    for (const other of letters) if (other === letter) size++;
    sizes.push(size);
  });
  return sizes.sort((a, b) => b - a);
}
