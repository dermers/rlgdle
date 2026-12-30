import type { RollContext } from '../context';
import { toNumbers } from '../letters';
import { defineBadges } from './definition';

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

function tileTotal({ letters }: RollContext) {
  let total = 0;
  for (const letter of letters) total += TILE_VALUES[letter]!;
  return total;
}

/** A counts as 1 and Z as 26. */
function alphabetTotal({ letters }: RollContext) {
  let total = 5;
  for (const letter of letters) total += letter;
  return total;
}

function isPrime(value: number) {
  if (value < 2) return false;
  for (let factor = 2; factor * factor <= value; factor++) if (value % factor === 0) return false;
  return true;
}

export const VALUE_BADGES = defineBadges('values', [
  {
    name: 'High Scorer',
    emoji: '🎖️',
    rule: 'Your letters are worth 20 points or more in Scrabble.',
    poem: 'high score champion medal brag',
    test: (roll) => tileTotal(roll) >= 20,
  },
  {
    name: 'Triple Word Score',
    emoji: '💎',
    rule: 'Your letters are worth 30 points or more in Scrabble.',
    poem: 'triple word score jewels glorious',
    test: (roll) => tileTotal(roll) >= 30,
  },
  {
    name: 'Cheap Tiles',
    emoji: '🏷️',
    rule: 'Every letter is worth just one point in Scrabble.',
    poem: 'cheap tiles bargain pennies humble',
    test: ({ letters }) => letters.every((letter) => TILE_VALUES[letter] === 1),
  },
  {
    name: 'Nice',
    emoji: '😎',
    rule: 'Count A as 1 up to Z as 26, and your letters add up to 69.',
    poem: 'nice wink smirk sunglasses smooth',
    test: (roll) => alphabetTotal(roll) === 69,
  },
  {
    name: 'The Answer',
    emoji: '🌌',
    rule: 'Count A as 1 up to Z as 26, and your letters add up to 42.',
    poem: 'answer universe towel galaxy ultimate',
    test: (roll) => alphabetTotal(roll) === 42,
  },
  {
    name: 'Prime Time',
    emoji: '📺',
    rule: 'Count A as 1 up to Z as 26, and your letters add up to a prime number.',
    poem: 'prime time television evening snacks',
    test: (roll) => isPrime(alphabetTotal(roll)),
  },
]);
