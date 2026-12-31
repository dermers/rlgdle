import { toNumbers } from './letters';

const TILE_VALUES = new Array<number>(26);
const LETTERS_BY_VALUE = {
  1: 'AEILNORSTU',
  2: 'DG',
  3: 'BCMP',
  4: 'FHVWY',
  5: 'K',
  8: 'JX',
  10: 'QZ',
};
for (const [value, letters] of Object.entries(LETTERS_BY_VALUE)) {
  for (const letter of toNumbers(letters)) TILE_VALUES[letter] = Number(value);
}

/** What the Scrabble tile for a letter is worth. */
export const tileValue = (letter: number) => TILE_VALUES[letter]!;

export const wordPoints = (word: string) =>
  toNumbers(word).reduce((total, letter) => total + tileValue(letter), 0);
