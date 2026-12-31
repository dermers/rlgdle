import { letterNumber } from './letters';

/** US QWERTY. Each row sits slightly to the right of the one above. */
const KEYBOARD_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row) =>
  [...row].map(letterNumber),
);

const LEFT_HAND = new Set([...'QWERTASDFGZXCVB'].map(letterNumber));

export const isLeftHand = (key: number) => LEFT_HAND.has(key);

const ROW_OF = new Array<number>(26);
const COLUMN_OF = new Array<number>(26);
KEYBOARD_ROWS.forEach((keys, row) =>
  keys.forEach((key, column) => {
    ROW_OF[key] = row;
    COLUMN_OF[key] = column;
  }),
);

export const rowOf = (key: number) => ROW_OF[key]!;

/** Which of the eight letter keys of an old phone each letter is on, from 0. */
export const PHONE_KEY: readonly number[] = [
  'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ',
].flatMap((letters, key) => [...letters].map(() => key));

/** 1 if `to` is the next key to the right in the same row, -1 for the left, otherwise 0. */
export function slideStep(from: number, to: number): number {
  if (ROW_OF[from] !== ROW_OF[to]) return 0;
  const step = COLUMN_OF[to]! - COLUMN_OF[from]!;
  return Math.abs(step) === 1 ? step : 0;
}

const NEIGHBORS = Array.from({ length: 26 }, (_, key) => {
  const row = ROW_OF[key]!;
  const column = COLUMN_OF[key]!;
  const above = KEYBOARD_ROWS[row - 1];
  const below = KEYBOARD_ROWS[row + 1];
  const same = KEYBOARD_ROWS[row]!;
  return [
    same[column - 1],
    same[column + 1],
    above?.[column],
    above?.[column + 1],
    below?.[column - 1],
    below?.[column],
  ].filter((near) => near !== undefined);
});

/** Keys that touch this one: left, right, and up to two each above and below. */
export const neighborKeys = (key: number): readonly number[] => NEIGHBORS[key]!;
