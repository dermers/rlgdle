import type { RollContext } from '../context';
import { isLeftHand, neighborKeys, PHONE_KEY, rowOf, slideStep } from '../keyboard';
import { encode, toNumbers } from '../letters';
import { nameApart } from '../lookalikes';
import { defineBadges, runStarts, tilesCovering, typoWord } from './definition';

const allFromRow = (row: number) => ({
  test: ({ letters }: RollContext) => letters.every((letter) => rowOf(letter) === row),
});

function slideStarts({ letters }: RollContext, length: number): number[] {
  const steps = [0, 1, 2, 3].map((tile) => slideStep(letters[tile]!, letters[tile + 1]!));
  return runStarts(steps, length);
}

/** `length` neighboring keys pressed in a line along one row, in either direction. */
const keySlide = (length: number) => ({
  test: (roll: RollContext) => slideStarts(roll, length).length > 0,
  tiles: (roll: RollContext) => tilesCovering(slideStarts(roll, length), length),
});

/** The first five letters of a keyboard layout, typed in any order but that one. */
function spilled(first: string) {
  const wanted = toNumbers(first);
  const exact = encode(wanted);
  return {
    // The five letters differ, so a roll with each of them has nothing else.
    test: ({ letters, code }: RollContext) =>
      code !== exact && wanted.every((letter) => letters.includes(letter)),
  };
}

export const KEYBOARD_BADGES = defineBadges('keyboard', [
  {
    name: 'Top Row',
    emoji: '🎩',
    rule: 'Every letter is on the top row of a keyboard.',
    poem: 'top row hat fancy typewriter',
    ...allFromRow(0),
  },
  {
    name: 'Home Row',
    emoji: '🛋️',
    rule: 'Every letter is on the middle row of a keyboard.',
    poem: 'home row couch slippers stay',
    ...allFromRow(1),
  },
  {
    name: 'Bottom Row',
    emoji: '🦶',
    rule: 'Every letter is on the bottom row of a keyboard.',
    poem: 'bottom row toes basement floor',
    ...allFromRow(2),
  },
  {
    name: 'Lefty',
    emoji: '👈',
    rule: 'You would type every letter with your left hand.',
    poem: 'lefty left mitten smudge doodle',
    test: ({ letters }) => letters.every(isLeftHand),
  },
  {
    name: 'Righty',
    emoji: '👉',
    rule: 'You would type every letter with your right hand.',
    poem: 'righty right handshake salute correct',
    test: ({ letters }) => !letters.some(isLeftHand),
  },
  {
    name: 'Switch Hands',
    emoji: '🤹',
    rule: 'You would switch hands for every letter while typing it.',
    poem: 'switch hands juggle clap pancake',
    test: ({ letters }) =>
      letters.every((letter, tile) => isLeftHand(letter) === (tile % 2 === 0)) ||
      letters.every((letter, tile) => isLeftHand(letter) === (tile % 2 === 1)),
  },
  {
    name: 'Key Slide',
    emoji: '🎹',
    rule: 'Three letters in a row sit side by side in one keyboard row, in order, like QWE or LKJ.',
    poem: 'key slide piano jazz slippery',
    ...keySlide(3),
  },
  {
    name: 'Long Slide',
    emoji: '🎢',
    rule: 'Four letters in a row sit side by side in one keyboard row, in order, like ASDF.',
    poem: 'long slide rollercoaster scream wild',
    ...keySlide(4),
  },
  {
    name: 'Key Smash',
    emoji: '💥',
    rule: 'All five letters sit side by side in one keyboard row, in order, like ASDFG.',
    poem: 'key smash keyboard chaos storm',
    ...keySlide(5),
  },
  {
    id: 'flip-phone', // Its name until 1.1.0. Saves hold it.
    name: 'Speed Dial',
    emoji: '📞',
    rule: 'Every letter shares one key on an old phone, like ABC on 2.',
    poem: 'speed dial ring call pocket',
    test: ({ letters }) => letters.every((letter) => PHONE_KEY[letter] === PHONE_KEY[letters[0]!]),
  },
  {
    name: 'Snake',
    emoji: '🐍',
    rule: 'Each letter touches the next one on a keyboard.',
    poem: 'snake slither hiss wiggle tail',
    test: ({ letters }) =>
      letters.every((letter, tile) => tile === 0 || neighborKeys(letters[tile - 1]!).includes(letter)),
  },
  {
    name: 'Spilled QWERTY',
    emoji: '🥛',
    rule: 'You have Q, W, E, R and T, the first letters on a QWERTY keyboard, but out of order.',
    poem: 'spilled qwerty milk crumbs mop',
    ...spilled('QWERT'),
  },
  {
    name: 'Spilled AZERTY',
    emoji: '🍷',
    rule: 'You have A, Z, E, R and T, the first letters on an AZERTY keyboard, but out of order.',
    poem: 'spilled azerty wine napkin stain',
    ...spilled('AZERT'),
  },
  {
    name: 'Spilled Colemak',
    emoji: '🧃',
    rule: 'You have Q, W, F, P and G, the first letters on a Colemak keyboard, but out of order.',
    poem: 'spilled colemak juice sticky puddle',
    ...spilled('QWFPG'),
  },
  {
    name: 'Spilled Dvorak',
    emoji: '🫗',
    rule: 'You have P, Y, F, G and C, the first letters on a Dvorak keyboard, but out of order.',
    poem: 'spilled dvorak pour splash drip',
    ...spilled('PYFGC'),
  },
  {
    name: 'Wrong Number',
    emoji: '☎️',
    rule: 'Not an English word, but on an old phone it dials the same number as a common one.',
    poem: 'wrong number dial oops stranger',
    test: (roll) => !roll.isWord && roll.dictionary.lookalikes.sameNumber(roll.letters).length > 0,
    word: (roll) =>
      nameApart(roll.dictionary.lookalikes.sameNumber(roll.letters), roll.code, typoWord(roll)),
  },
]);
