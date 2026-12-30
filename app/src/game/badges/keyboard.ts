import type { RollContext } from '../context';
import { isLeftHand, rowOf, slideStep } from '../keyboard';
import { defineBadges, runStarts, tilesCovering } from './definition';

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
    rule: 'Three letters in a row are neighbors on the keyboard, like QWE or LKJ.',
    poem: 'key slide piano jazz slippery',
    ...keySlide(3),
  },
  {
    name: 'Long Slide',
    emoji: '🎢',
    rule: 'Four letters in a row are neighbors on the keyboard, like ASDF.',
    poem: 'long slide rollercoaster scream wild',
    ...keySlide(4),
  },
  {
    name: 'Key Smash',
    emoji: '💥',
    rule: 'All five letters are neighbors on the keyboard, like ASDFG.',
    poem: 'key smash keyboard chaos thunder',
    ...keySlide(5),
  },
]);
