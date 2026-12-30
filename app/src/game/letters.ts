/**
 * Letters are numbers from 0 (A) to 25 (Z). A string of a known length is also written as one
 * number in base 26, called its code. Codes make checking all 11.9 million rolls quick.
 */
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const ROLL_LENGTH = 5;

/** POWERS[n] is 26^n, the number of strings of length n. */
export const POWERS = [0, 1, 2, 3, 4, 5, 6, 7].map((exponent) => 26 ** exponent) as readonly number[];
export const ROLL_COUNT = POWERS[ROLL_LENGTH]!;

export const letterNumber = (letter: string) => ALPHABET.indexOf(letter);

export const toNumbers = (text: string) => [...text.toUpperCase()].map(letterNumber);

export function encode(letters: readonly number[], start = 0, length = letters.length): number {
  let code = 0;
  for (let i = start; i < start + length; i++) code = code * 26 + letters[i]!;
  return code;
}

export function lettersOf(code: number, length: number): number[] {
  const letters = new Array<number>(length);
  for (let i = length - 1; i >= 0; i--) {
    letters[i] = code % 26;
    code = Math.floor(code / 26);
  }
  return letters;
}

export const decode = (code: number, length: number) =>
  lettersOf(code, length)
    .map((letter) => ALPHABET[letter])
    .join('');

/** Numbers every string up to six letters long, so strings of different lengths never collide. */
const KEY_OFFSETS = [0, 1, 2, 3, 4, 5, 6].map((length) =>
  POWERS.slice(0, length).reduce((sum, power) => sum + power, 0),
);
export const stringKey = (code: number, length: number) => KEY_OFFSETS[length]! + code;
