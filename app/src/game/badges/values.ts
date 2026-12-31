import { tilesFor } from '../bestPlay';
import type { RollContext } from '../context';
import { tileValue } from '../scrabble';
import { defineBadges, onlyFrom } from './definition';

/** Rules for a badge about what the letters add up to, when each letter counts as `valueOf` says. */
const totalOf = (valueOf: (letter: number) => number) => (wins: (total: number) => boolean) => ({
  test: ({ letters }: RollContext) => {
    let total = 0;
    for (const letter of letters) total += valueOf(letter);
    return wins(total);
  },
  letterValue: valueOf,
});

const tileTotal = totalOf(tileValue);
/** A counts as 1 and Z as 26. */
const alphabetTotal = totalOf((letter) => letter + 1);

const bestPlay = ({ dictionary, letters }: RollContext) => dictionary.bestPlay(letters);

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
    ...tileTotal((total) => total >= 20),
  },
  {
    name: 'Triple Word Score',
    emoji: '💎',
    rule: 'Your letters are worth 30 points or more in Scrabble.',
    poem: 'triple word score jewels glorious',
    ...tileTotal((total) => total >= 30),
  },
  {
    name: 'Cheap Tiles',
    emoji: '🏷️',
    rule: 'Every letter is worth just one point in Scrabble.',
    poem: 'cheap tiles bargain pennies humble',
    test: ({ letters }) => letters.every((letter) => tileValue(letter) === 1),
  },
  {
    name: 'Nice',
    emoji: '😎',
    rule: 'With A = 1 up to Z = 26, your letters add up to 69.',
    poem: 'nice wink smirk sunglasses smooth',
    ...alphabetTotal((total) => total === 69),
  },
  {
    name: 'The Answer',
    emoji: '🌌',
    rule: 'With A = 1 up to Z = 26, your letters add up to 42.',
    poem: 'answer universe towel galaxy ultimate',
    ...alphabetTotal((total) => total === 42),
  },
  {
    name: 'Prime Time',
    emoji: '📺',
    rule: 'With A = 1 up to Z = 26, your letters add up to a prime number.',
    poem: 'prime time television evening snacks',
    ...alphabetTotal(isPrime),
  },
  {
    name: 'Blackjack',
    emoji: '🃏',
    rule: 'Your letters are worth exactly 21 points in Scrabble.',
    poem: 'blackjack cards dealer lucky gamble',
    ...tileTotal((total) => total === 21),
  },
  {
    name: 'Easy Street',
    emoji: '😌',
    rule: 'Only the letters everyone guesses first: R, S, T, L, N or E.',
    poem: 'easy street stroll breezy hammock',
    ...onlyFrom('RSTLNE'),
  },
  {
    name: 'Hard Mode',
    emoji: '💀',
    rule: 'Only awkward letters: B, J, K, P, Q, V, W, X, Y or Z.',
    poem: 'hard mode sweat stubborn boss',
    ...onlyFrom('BJKPQVWXYZ'),
  },
  {
    name: 'Even Stevens',
    emoji: '🤝',
    rule: 'With A = 1 up to Z = 26, every letter is an even number.',
    poem: 'even stevens fair share truce',
    ...onlyFrom('BDFHJLNPRTVXZ'),
  },
  {
    name: 'Odd Squad',
    emoji: '👽',
    rule: 'With A = 1 up to Z = 26, every letter is an odd number.',
    poem: 'odd squad quirky misfits lopsided',
    ...onlyFrom('ACEGIKMOQSUWY'),
  },
  {
    name: 'Century Club',
    emoji: '💯',
    rule: 'With A = 1 up to Z = 26, your letters add up to 100.',
    poem: 'century club hundred candles ancient',
    ...alphabetTotal((total) => total === 100),
  },
  {
    name: 'Best Play',
    emoji: '🅰️',
    rule: 'Your letters can make a word worth 15 points or more in Scrabble.',
    poem: 'best play rack shuffle clever',
    test: (roll) => (bestPlay(roll)?.points ?? 0) >= 15,
    tiles: (roll) => tilesFor(bestPlay(roll)!.word, roll.letters),
    word: (roll) => bestPlay(roll)!.word,
  },
]);
