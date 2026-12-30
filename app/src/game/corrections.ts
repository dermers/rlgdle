import type { Dictionary } from './dictionary';
import { forEachEdit } from './edits';
import { neighborKeys } from './keyboard';
import { lettersOf, POWERS, stringKey } from './letters';

/**
 * How a roll can be corrected to an everyday word.
 * - typo: one edit away
 * - autocorrect: two edits away or fewer
 * - fat-finger: one letter replaced by a key that touches it
 * - swapped: two side-by-side letters swapped
 * - near-miss: four letters that are one edit from a four-letter word
 *
 * These describe spelling only. The badge rules decide which of them count.
 */
export type CorrectionKind = 'typo' | 'autocorrect' | 'fat-finger' | 'swapped' | 'near-miss';

export interface Corrections {
  /** `code` is four letters for near-miss and five for the rest. */
  has(kind: CorrectionKind, code: number): boolean;
  /** The most common word, then the first alphabetically. */
  find(kind: CorrectionKind, code: number): string | undefined;
}

export function forEachFatFinger(code: number, visit: (code: number) => void): void {
  lettersOf(code, 5).forEach((letter, index) => {
    const place = POWERS[4 - index]!;
    for (const near of neighborKeys(letter)) visit(code + (near - letter) * place);
  });
}

export function forEachSwap(code: number, visit: (code: number) => void): void {
  const letters = lettersOf(code, 5);
  for (let i = 0; i < 4; i++) {
    const difference = letters[i + 1]! - letters[i]!;
    visit(code + difference * POWERS[4 - i]! - difference * POWERS[3 - i]!);
  }
}

/** Searches outward from a roll. Used in the browser, where only one roll is scored at a time. */
export function createSearchCorrections(dictionary: Dictionary): Corrections {
  const { everyday, everydayRanks } = dictionary;

  function search(kind: CorrectionKind, code: number): string | undefined {
    let best = everyday.length;
    const consider = (candidate: number, length: number) => {
      const rank = everydayRanks.get(stringKey(candidate, length));
      if (rank !== undefined && rank < best) best = rank;
    };
    switch (kind) {
      case 'typo':
        forEachEdit(code, 5, 4, 6, consider);
        break;
      case 'autocorrect': {
        const oneAway = new Map<number, [code: number, length: number]>();
        forEachEdit(code, 5, 4, 6, (near, length) => {
          oneAway.set(stringKey(near, length), [near, length]);
        });
        for (const [near, length] of oneAway.values()) forEachEdit(near, length, 4, 6, consider);
        break;
      }
      case 'fat-finger':
        forEachFatFinger(code, (candidate) => consider(candidate, 5));
        break;
      case 'swapped':
        forEachSwap(code, (candidate) => consider(candidate, 5));
        break;
      case 'near-miss':
        forEachEdit(code, 4, 4, 4, consider);
        break;
    }
    return everyday[best];
  }

  // A badge asks whether there is a word and then which one, so remember the last answer.
  const last = new Map<CorrectionKind, { code: number; word: string | undefined }>();
  function find(kind: CorrectionKind, code: number) {
    const known = last.get(kind);
    if (known?.code === code) return known.word;
    const word = search(kind, code);
    last.set(kind, { code, word });
    return word;
  }

  return { find, has: (kind, code) => find(kind, code) !== undefined };
}
