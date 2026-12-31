import { forEachEdit } from './edits';
import { encode, ROLL_LENGTH, toNumbers } from './letters';

/** Everyday words that a roll looks like without being spelled like them. */
export interface Lookalikes {
  /** Everyday five-letter words on the same phone keys, most common first. Includes the roll itself if it is one. */
  sameNumber(letters: readonly number[]): readonly string[];
  /** Everyday five-letter words reached by moving every letter 1 to 25 steps, wrapping, most common first. */
  shifted(letters: readonly number[]): readonly string[];
}

const NONE: readonly string[] = [];

/** Which of the eight keys of an old phone each letter is on, from 0. */
const PHONE_KEY = ['ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ'].flatMap(
  (letters, key) => [...letters].map(() => key),
);

const phoneNumber = (letters: readonly number[]) =>
  letters.reduce((number, letter) => number * 8 + PHONE_KEY[letter]!, 0);

/** The steps from the first letter to each of the others, which shifting a word leaves alone. */
function shape(letters: readonly number[]): number {
  let code = 0;
  for (let i = 1; i < letters.length; i++) code = code * 26 + ((letters[i]! - letters[0]! + 26) % 26);
  return code;
}

/** Odds are built by asking about every roll, so both answers are worked out here, once. */
export function createLookalikes(everyday: readonly string[]): Lookalikes {
  const numbers = new Map<number, string[]>();
  const shapes = new Map<number, { word: string; first: number }[]>();
  const add = <T>(map: Map<number, T[]>, key: number, value: T) => {
    const group = map.get(key);
    if (group) group.push(value);
    else map.set(key, [value]);
  };
  for (const word of everyday) {
    if (word.length !== ROLL_LENGTH) continue;
    const letters = toNumbers(word);
    add(numbers, phoneNumber(letters), word);
    add(shapes, shape(letters), { word, first: letters[0]! });
  }

  // Words of one shape differ in their first letter. A roll must not be given itself, so each
  // shape keeps one list for every first letter a roll of that shape can have.
  const shifts = new Map<number, (readonly string[])[]>();
  for (const [key, group] of shapes) {
    const all = group.map(({ word }) => word);
    const byFirst = new Array<readonly string[]>(26).fill(all);
    for (const { word, first } of group) {
      byFirst[first] = all.length === 1 ? NONE : all.filter((other) => other !== word);
    }
    shifts.set(key, byFirst);
  }

  return {
    sameNumber: (letters) => numbers.get(phoneNumber(letters)) ?? NONE,
    shifted: (letters) => shifts.get(shape(letters))?.[letters[0]!] ?? NONE,
  };
}

/** The typo word if it is a candidate, else the first candidate over one change away, else undefined. */
export function nameApart(
  candidates: readonly string[],
  code: number,
  typoWord: string | undefined,
): string | undefined {
  if (typoWord !== undefined && candidates.includes(typoWord)) return typoWord;
  if (candidates.length === 0) return undefined;
  const near = new Set<number>();
  forEachEdit(code, ROLL_LENGTH, ROLL_LENGTH, ROLL_LENGTH, (edit) => near.add(edit));
  return candidates.find((word) => !near.has(encode(toNumbers(word))));
}

/** Fewest steps from one to the other, 1 to 13. */
export function shiftSteps(roll: string, word: string): number {
  const forward = (toNumbers(word)[0]! - toNumbers(roll)[0]! + 26) % 26;
  return Math.min(forward, 26 - forward);
}
