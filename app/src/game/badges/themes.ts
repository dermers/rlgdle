import type { RollContext } from '../context';
import { encode, toNumbers } from '../letters';
import { defineBadges, onlyFrom, tilesWhere } from './definition';
import { findLetters } from './finder';

const ELEMENTS =
  'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br ' +
  'Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho ' +
  'Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es ' +
  'Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og';
const symbolsOf = (length: number) =>
  new Set(
    ELEMENTS.split(' ')
      .filter((symbol) => symbol.length === length)
      .map((symbol) => encode(toNumbers(symbol))),
  );
const SHORT_SYMBOLS = symbolsOf(1);
const LONG_SYMBOLS = symbolsOf(2);

function splitsIntoElements({ letters }: RollContext): boolean {
  // Whether the letters before the current tile split cleanly, with and without the last one.
  let beforeLast = false;
  let before = true;
  for (let tile = 0; tile < 5; tile++) {
    const letter = letters[tile]!;
    const now: boolean =
      (before && SHORT_SYMBOLS.has(letter)) ||
      (beforeLast && LONG_SYMBOLS.has(letters[tile - 1]! * 26 + letter));
    beforeLast = before;
    before = now;
  }
  return before;
}

/** What each letter turns into when the roll is turned upside down. */
const UPSIDE_DOWN = new Map(
  ['HH', 'II', 'NN', 'OO', 'SS', 'XX', 'ZZ', 'MW', 'WM'].map(
    (pair) => toNumbers(pair) as [number, number],
  ),
);

const { test: isFaceCards } = onlyFrom('AKQJT');

const SANDWICHES = ['BLT', 'PBJ'].map(toNumbers);

/** Whether the roll has every letter of the sandwich, in any order. */
const canMake = ({ letters }: RollContext, sandwich: readonly number[]) =>
  sandwich.every((letter) => letters.includes(letter));

export const THEME_BADGES = defineBadges('themes', [
  {
    name: 'Roman',
    emoji: '🏛️',
    rule: 'Every letter is a Roman numeral.',
    poem: 'roman toga marble empire column',
    ...onlyFrom('IVXLCDM'),
  },
  {
    name: 'Sheet Music',
    emoji: '🎼',
    rule: 'Every letter is a musical note, from A to G.',
    poem: 'sheet music violin melody hum',
    ...onlyFrom('ABCDEFG'),
  },
  {
    name: 'Mirror',
    emoji: '🦋',
    rule: 'Every letter looks the same in a mirror.',
    poem: 'mirror butterfly wings hello stranger',
    ...onlyFrom('AHIMOTUVWXY'),
  },
  {
    name: 'Genome',
    emoji: '🧬',
    rule: 'Every letter is A, C, G or T, the four letters of DNA.',
    poem: 'genome helix ancestor jellyfish tangled',
    ...onlyFrom('ACGT'),
  },
  {
    name: 'Periodic',
    emoji: '⚗️',
    rule: 'Your whole roll splits into symbols from the periodic table.',
    poem: 'periodic atom beaker bubble neon',
    test: splitsIntoElements,
  },
  {
    name: 'Front Half',
    emoji: '🐴',
    rule: 'Every letter is from the first half of the alphabet, A to M.',
    poem: 'front half horse gallop first',
    ...onlyFrom('ABCDEFGHIJKLM'),
  },
  {
    name: 'Back Half',
    emoji: '🐎',
    rule: 'Every letter is from the second half of the alphabet, N to Z.',
    poem: 'back half tail swish last',
    ...onlyFrom('NOPQRSTUVWXYZ'),
  },
  {
    name: 'Cartwheel',
    emoji: '🤸',
    rule: 'Your roll looks the same upside down, like SWIMS.',
    poem: 'cartwheel upside down grass whirl',
    test: ({ letters }) =>
      letters.every((letter, tile) => UPSIDE_DOWN.get(letter) === letters[4 - tile]),
  },
  {
    name: 'Straight Edge',
    emoji: '📐',
    rule: 'Every letter is made only of straight lines.',
    poem: 'straight edge corner sharp tidy',
    ...onlyFrom('AEFHIKLMNTVWXYZ'),
  },
  {
    name: 'Curves Ahead',
    emoji: '➰',
    rule: 'Every letter has a curve in it.',
    poem: 'curves ahead road swoop scenic',
    ...onlyFrom('BCDGJOPQRSU'),
  },
  {
    name: 'Hugs and Kisses',
    emoji: '🤗',
    rule: 'Your roll contains XO or OX.',
    poem: 'hugs kisses squeeze sweetheart blushing',
    ...findLetters(['XO', 'OX']),
  },
  {
    name: 'Quite Right',
    emoji: '✅',
    rule: 'You have a Q with a U right after it.',
    poem: 'quite right proper indeed splendid',
    ...findLetters(['QU']),
  },
  {
    name: 'Hole in One',
    emoji: '🍩',
    rule: 'Every letter has a hole in it.',
    poem: 'hole one donut doughy sprinkles',
    ...onlyFrom('ABDOPQR'),
  },
  {
    name: 'Still Water',
    emoji: '🌊',
    rule: 'Every letter looks the same reflected in water, like BOXED.',
    poem: 'still water ripple pond calm',
    ...onlyFrom('BCDEHIKOX'),
  },
  {
    name: 'Dot Dot Dot',
    emoji: '⚫',
    rule: 'Only E, H, I or S: all dots in Morse code.',
    poem: 'dot telegraph tap patter secrets',
    ...onlyFrom('EHIS'),
  },
  {
    name: 'Dash It All',
    emoji: '➖',
    rule: 'Only M, O or T: all dashes in Morse code.',
    poem: 'dash all bother dramatic mustache',
    ...onlyFrom('MOT'),
  },
  {
    name: 'Report Card',
    emoji: '📝',
    rule: 'Every letter is a school grade, A, B, C, D or F.',
    poem: 'report card homework teacher excuses',
    ...onlyFrom('ABCDF'),
  },
  {
    name: 'Royal Flush',
    emoji: '♠️',
    rule: 'You have A, K, Q, J and T, in any order.',
    poem: 'royal flush ace velvet unbeatable',
    test: (roll) => roll.groups.length === 5 && isFaceCards(roll),
  },
  {
    name: 'Face Cards',
    emoji: '🎴',
    rule: 'Every letter is a high playing card, A, K, Q, J or T.',
    poem: 'face cards poker bluff grin',
    test: isFaceCards,
  },
  {
    name: 'Tic-Tac-Toe',
    emoji: '❌',
    rule: 'Every letter is an X or an O.',
    poem: 'tic tac toe rematch draw',
    ...onlyFrom('XO'),
  },
  {
    name: 'One Size Fits All',
    emoji: '👕',
    rule: 'Every letter is a clothing size, S, M, L or X.',
    poem: 'one size fits baggy laundry',
    ...onlyFrom('SMLX'),
  },
  {
    name: 'Which Way',
    emoji: '🧭',
    rule: 'Every letter is a compass direction, N, S, E or W.',
    poem: 'which way compass north wandering',
    ...onlyFrom('NSEW'),
  },
  {
    name: 'Player One',
    emoji: '🎮',
    rule: 'Every letter is a WASD key, the ones that move you in computer games.',
    poem: 'player one ready button dodge',
    ...onlyFrom('WASD'),
  },
  {
    name: 'Bored in Math',
    emoji: '🥱',
    rule: 'Every letter can be typed on a calculator held upside down.',
    poem: 'bored math calculator giggle desk',
    // The digits 0 to 9, read the other way up.
    ...onlyFrom('BEGHILOSZ'),
  },
  {
    name: 'Lunch Order',
    emoji: '🥓',
    rule: 'You have the letters for a BLT or a PBJ, in any order.',
    poem: 'lunch order crispy jelly napkin',
    test: (roll) => SANDWICHES.some((sandwich) => canMake(roll, sandwich)),
    tiles: (roll) => {
      const wanted = SANDWICHES.filter((sandwich) => canMake(roll, sandwich)).flat();
      return tilesWhere(roll, (letter) => wanted.includes(letter));
    },
  },
  {
    name: 'Old MacDonald',
    emoji: '🚜',
    rule: 'Every letter is an E, an I or an O.',
    poem: 'old farm tractor barn sing',
    ...onlyFrom('EIO'),
  },
]);
