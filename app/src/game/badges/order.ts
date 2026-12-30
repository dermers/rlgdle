import type { RollContext } from '../context';
import { letterNumber } from '../letters';
import { defineBadges, runStarts, tilesCovering, tilesWhere } from './definition';
import { findLetters } from './finder';

/** `length` letters in a row that follow the alphabet, forwards or backwards. */
const alphabetRun = (length: number) => ({
  test: (roll: RollContext) => runStarts(roll.steps, length).length > 0,
  tiles: (roll: RollContext) => tilesCovering(runStarts(roll.steps, length), length),
});

const A = letterNumber('A');
const Z = letterNumber('Z');

export const ORDER_BADGES = defineBadges('order', [
  {
    name: 'Neighbors',
    emoji: '🏘️',
    rule: 'Two letters side by side are also next to each other in the alphabet.',
    poem: 'neighbors fence borrow sugar wave',
    ...alphabetRun(2),
  },
  {
    name: 'ABC',
    emoji: '🔤',
    rule: 'Three letters in a row follow the alphabet, forwards or backwards.',
    poem: 'abc alphabet soup song learn',
    ...alphabetRun(3),
  },
  {
    name: 'ABCD',
    emoji: '🧮',
    rule: 'Four letters in a row follow the alphabet, forwards or backwards.',
    poem: 'abcd counting beads patient row',
    ...alphabetRun(4),
  },
  {
    name: 'Straight',
    emoji: '📏',
    rule: 'All five letters follow the alphabet in a row, forwards or backwards.',
    poem: 'straight ruler line perfect onward',
    ...alphabetRun(5),
  },
  {
    name: 'Climber',
    emoji: '🧗',
    rule: 'Every letter comes later in the alphabet than the one before it.',
    poem: 'climber ladder rope higher brave',
    test: ({ steps }) => steps.every((step) => step > 0),
  },
  {
    name: 'Slider',
    emoji: '🛷',
    rule: 'Every letter comes earlier in the alphabet than the one before it.',
    poem: 'slider sled snow downhill whee',
    test: ({ steps }) => steps.every((step) => step < 0),
  },
  {
    name: 'Mountain',
    emoji: '⛰️',
    rule: 'Your letters climb the alphabet to the middle, then come back down.',
    poem: 'mountain goat peak cloud yodel',
    test: ({ steps: [a, b, c, d] }) => a! > 0 && b! > 0 && c! < 0 && d! < 0,
  },
  {
    name: 'Valley',
    emoji: '🏞️',
    rule: 'Your letters go down the alphabet to the middle, then climb back up.',
    poem: 'valley river moss quiet below',
    test: ({ steps: [a, b, c, d] }) => a! < 0 && b! < 0 && c! > 0 && d! > 0,
  },
  {
    name: 'Even Steps',
    emoji: '👣',
    rule: 'Your letters move through the alphabet in equal steps, like ACEGI.',
    poem: 'even steps stairs march tiptoe',
    test: ({ steps }) => steps[0] !== 0 && steps.every((step) => step === steps[0]),
  },
  {
    name: 'Zigzag',
    emoji: '⚡',
    rule: 'Your letters keep switching between going later and earlier in the alphabet.',
    poem: 'zigzag lightning sideways swerve spark',
    test: ({ steps: [a, b, c, d] }) => a! * b! < 0 && b! * c! < 0 && c! * d! < 0,
  },
  {
    name: 'Inchworm',
    emoji: '🐛',
    rule: 'Each letter matches the one before or sits right next to it in the alphabet, but not all five match.',
    poem: 'inchworm wiggle crawl slow leafy',
    test: ({ steps }) =>
      steps.every((step) => Math.abs(step) <= 1) && steps.some((step) => step !== 0),
  },
  {
    name: 'Jumbled Straight',
    emoji: '🧩',
    rule: 'Your letters are five in a row from the alphabet, but in mixed-up order.',
    poem: 'jumbled straight puzzle pieces almost',
    test: (roll) =>
      roll.groups.length === 5 &&
      Math.max(...roll.letters) - Math.min(...roll.letters) === 4 &&
      runStarts(roll.steps, 5).length === 0,
  },
  {
    name: 'Six Seven',
    emoji: '🤷',
    rule: 'Your roll contains F then G, the sixth and seventh letters.',
    poem: 'six seven shrug maybe whatever',
    ...findLetters(['FG']),
  },
  {
    name: 'Staircase',
    emoji: '↗️',
    rule: 'Your letters climb the alphabet but pause on the way, like ABBCD.',
    poem: 'staircase creak banister upward pause',
    test: ({ steps }) =>
      steps.every((step) => step >= 0) && steps.includes(0) && steps.some((step) => step > 0),
  },
  {
    name: 'Escalator',
    emoji: '↘️',
    rule: 'Your letters go down the alphabet but pause on the way, like DCBBA.',
    poem: 'escalator mall glide descend shopping',
    test: ({ steps }) =>
      steps.every((step) => step <= 0) && steps.includes(0) && steps.some((step) => step < 0),
  },
  {
    name: 'Almost Home',
    emoji: '🏡',
    rule: 'Your first and last letters are next to each other in the alphabet.',
    poem: 'almost home porch lantern doorstep',
    test: ({ letters }) => Math.abs(letters[0]! - letters[4]!) === 1,
    tiles: () => [0, 4],
  },
  {
    name: 'A to Z',
    emoji: '📖',
    rule: 'You have both an A and a Z.',
    poem: 'dictionary everything between chapter vast',
    test: ({ letters }) => letters.includes(A) && letters.includes(Z),
    tiles: (roll) => tilesWhere(roll, (letter) => letter === A || letter === Z),
  },
  {
    name: 'Head of the Line',
    emoji: '🚶',
    rule: 'Your roll starts with A.',
    poem: 'head line eager early elbows',
    test: ({ letters }) => letters[0] === A,
    tiles: () => [0],
  },
  {
    name: 'Grand Finale',
    emoji: '🎆',
    rule: 'Your roll ends with Z.',
    poem: 'grand finale fireworks curtain bow',
    test: ({ letters }) => letters[4] === Z,
    tiles: () => [4],
  },
]);
