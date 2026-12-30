import type { RollContext } from '../context';
import { encode, toNumbers } from '../letters';
import { defineBadges } from './definition';

function onlyFrom(allowed: string) {
  const letters = new Set(toNumbers(allowed));
  return { test: (roll: RollContext) => roll.letters.every((letter) => letters.has(letter)) };
}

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
    rule: 'Your roll can be split up completely into chemical element symbols.',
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
]);
