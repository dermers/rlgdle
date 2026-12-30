import {
  forEachFatFinger,
  forEachSwap,
  type CorrectionKind,
  type Corrections,
} from '../src/game/corrections';
import type { Dictionary } from '../src/game/dictionary';
import { forEachEdit } from '../src/game/edits';
import { encode, POWERS, toNumbers } from '../src/game/letters';

/**
 * One byte per possible roll (or per four letters, for near-miss): 1 if that kind of correction
 * finds an everyday word. Marking outward from ten thousand words is far quicker than searching
 * outward from twelve million rolls. The memory is shared, so worker threads can fill it together.
 */
export type EditTables = Record<CorrectionKind, Uint8Array<SharedArrayBuffer>>;

const table = (length: number) => new Uint8Array(new SharedArrayBuffer(POWERS[length]!));

export const createEditTables = (): EditTables => ({
  typo: table(5),
  autocorrect: table(5),
  'fat-finger': table(5),
  swapped: table(5),
  'near-miss': table(4),
});

/** Marks everything the everyday words reach, taking every `stride`th word from `first`. */
export function markEverydayWords(
  tables: EditTables,
  { everyday }: Dictionary,
  first: number,
  stride: number,
): void {
  for (let i = first; i < everyday.length; i += stride) {
    const word = everyday[i]!;
    const code = encode(toNumbers(word));
    const length = word.length;

    forEachEdit(code, length, 5, 5, (near) => {
      tables.typo[near] = 1;
    });
    forEachEdit(code, length, 4, 6, (near, nearLength) => {
      forEachEdit(near, nearLength, 5, 5, (far) => {
        tables.autocorrect[far] = 1;
      });
    });
    if (length === 5) {
      forEachFatFinger(code, (near) => {
        tables['fat-finger'][near] = 1;
      });
      forEachSwap(code, (near) => {
        tables.swapped[near] = 1;
      });
    }
    if (length === 4) {
      forEachEdit(code, 4, 4, 4, (near) => {
        tables['near-miss'][near] = 1;
      });
    }
  }
}

/** The same answers as the browser's search, without the words. Odds only need yes or no. */
export const tableCorrections = (tables: EditTables): Corrections => ({
  has: (kind, code) => tables[kind][code] === 1,
  find: () => {
    throw new Error('The tables record that there is a correction, not which word it is');
  },
});
