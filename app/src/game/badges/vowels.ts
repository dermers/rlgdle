import type { RollContext } from '../context';
import { toNumbers } from '../letters';
import { defineBadges, tilesWhere } from './definition';

const VOWELS = new Set(toNumbers('AEIOU'));
const isVowel = (letter: number) => VOWELS.has(letter);

function vowelCount({ letters }: RollContext) {
  let count = 0;
  for (const letter of letters) if (isVowel(letter)) count++;
  return count;
}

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
    rule: 'Consonants and vowels take turns, so you can say it like a word.',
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
]);
