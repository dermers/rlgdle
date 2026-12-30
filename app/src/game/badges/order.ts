import type { RollContext } from '../context';
import { defineBadges, runStarts, tilesCovering } from './definition';

/** `length` letters in a row that follow the alphabet, forwards or backwards. */
const alphabetRun = (length: number) => ({
  test: (roll: RollContext) => runStarts(roll.steps, length).length > 0,
  tiles: (roll: RollContext) => tilesCovering(runStarts(roll.steps, length), length),
});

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
]);
