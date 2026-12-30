import type { RollContext } from '../context';
import { letterNumber, toNumbers } from '../letters';
import { defineBadges, tilesCovering, tilesWhere } from './definition';

const VOWELS = new Set(toNumbers('AEIOU'));
const isVowel = (letter: number) => VOWELS.has(letter);

function vowelCount({ letters }: RollContext) {
  let count = 0;
  for (const letter of letters) if (isVowel(letter)) count++;
  return count;
}

/** Where three vowels in a row start. */
const vowelRunStarts = ({ letters }: RollContext) =>
  [0, 1, 2].filter((start) => letters.slice(start, start + 3).every(isVowel));

const Y = letterNumber('Y');

export const VOWEL_BADGES = defineBadges('vowels', [
  {
    name: 'No Vowels',
    emoji: '🤐',
    rule: 'There is not a single A, E, I, O or U.',
    poem: 'no vowels shh hmm zipper',
    test: (roll) => vowelCount(roll) === 0,
  },
  {
    name: 'Lone Vowel',
    emoji: '🐺',
    rule: 'You have exactly one vowel.',
    poem: 'lone vowel wolf howl moon',
    test: (roll) => vowelCount(roll) === 1,
    tiles: (roll) => tilesWhere(roll, isVowel),
  },
  {
    name: 'Say It Out Loud',
    emoji: '📣',
    rule: 'Consonant, vowel, consonant, vowel, consonant, so you can say it like a word.',
    poem: 'say loud banana shout proudly',
    test: ({ letters }) => letters.every((letter, tile) => isVowel(letter) === (tile % 2 === 1)),
  },
  {
    name: 'All Vowels',
    emoji: '🎶',
    rule: 'Every letter is a vowel.',
    poem: 'all vowels opera ooh aria',
    test: (roll) => vowelCount(roll) === 5,
  },
  {
    name: 'Full Set',
    emoji: '🏆',
    rule: 'You have A, E, I, O and U, once each.',
    poem: 'full set treasure collect everything',
    test: (roll) => roll.groups.length === 5 && vowelCount(roll) === 5,
  },
  {
    name: 'Vowel Movement',
    emoji: '🚽',
    rule: 'Vowel, consonant, vowel, consonant, vowel, all nice and regular.',
    poem: 'vowel movement plunger relief flush',
    test: ({ letters }) => letters.every((letter, tile) => isVowel(letter) === (tile % 2 === 0)),
  },
  {
    name: 'Yodel',
    emoji: '🏔️',
    rule: 'You have three or more vowels in a row.',
    poem: 'yodel alps cheese lonely echo',
    test: (roll) => vowelRunStarts(roll).length > 0,
    tiles: (roll) => tilesCovering(vowelRunStarts(roll), 3),
  },
  {
    name: 'Lone Consonant',
    emoji: '🏝️',
    rule: 'You have exactly one consonant.',
    poem: 'lone consonant castaway coconut drifting',
    test: (roll) => vowelCount(roll) === 4,
    tiles: (roll) => tilesWhere(roll, (letter) => !isVowel(letter)),
  },
  {
    name: 'Vowel Collector',
    emoji: '🧺',
    rule: 'You have three or more different vowels.',
    poem: 'vowel collector basket gather hoard',
    test: ({ letters }) => new Set(letters.filter(isVowel)).size >= 3,
    tiles: (roll) => tilesWhere(roll, isVowel),
  },
  {
    name: 'Open Door',
    emoji: '🚪',
    rule: 'Your roll starts and ends with a vowel.',
    poem: 'open door draft creaky enter',
    test: ({ letters }) => isVowel(letters[0]!) && isVowel(letters[4]!),
    tiles: () => [0, 4],
  },
  {
    name: 'Tongue Twister',
    emoji: '👅',
    rule: 'You have five different letters and not one vowel.',
    poem: 'tongue twister seashells mumbled knots',
    test: (roll) => roll.groups.length === 5 && vowelCount(roll) === 0,
  },
  {
    name: 'Y Not',
    emoji: '🙃',
    rule: 'You have a Y but no A, E, I, O or U.',
    poem: 'not why shrug yonder rhythm',
    test: (roll) => vowelCount(roll) === 0 && roll.letters.includes(Y),
    tiles: (roll) => tilesWhere(roll, (letter) => letter === Y),
  },
]);
