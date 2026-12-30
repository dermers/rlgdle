import type { RollContext } from '../context';
import { countOf, defineBadges, tilesCovering, tilesWhere } from './definition';

/** Tests for exact group sizes, largest first: [2, 2, 1] is two pairs. */
const groupsAre =
  (...sizes: number[]) =>
  ({ groups }: RollContext) =>
    groups.length === sizes.length && sizes.every((size, i) => groups[i] === size);

const repeatedTiles = (roll: RollContext) =>
  tilesWhere(roll, (letter) => countOf(roll, letter) > 1);

/** Where `length` identical letters sit side by side. */
function sameStarts({ steps }: RollContext, length: number): number[] {
  const starts: number[] = [];
  for (let start = 0; start + length <= 5; start++) {
    let same = 0;
    while (same < length - 1 && steps[start + same] === 0) same++;
    if (same === length - 1) starts.push(start);
  }
  return starts;
}

export const MATCHING_BADGES = defineBadges('matching', [
  {
    name: 'All Different',
    emoji: '🌈',
    rule: 'All five letters are different.',
    poem: 'different rainbow parade everyone odd',
    test: groupsAre(1, 1, 1, 1, 1),
  },
  {
    name: 'Pair',
    emoji: '🧦',
    rule: 'Exactly two of your letters match.',
    poem: 'pair socks cozy lost together',
    test: groupsAre(2, 1, 1, 1),
    tiles: repeatedTiles,
  },
  {
    name: 'Two Pair',
    emoji: '👟',
    rule: 'You have two different pairs of matching letters.',
    poem: 'two pair shoes dancing squeak',
    test: groupsAre(2, 2, 1),
    tiles: repeatedTiles,
  },
  {
    name: 'Three of a Kind',
    emoji: '☘️',
    rule: 'Exactly three of your letters match, and the other two are different.',
    poem: 'three kind clover lucky wishes',
    test: groupsAre(3, 1, 1),
    tiles: repeatedTiles,
  },
  {
    name: 'Full House',
    emoji: '🏠',
    rule: 'You have three of one letter and two of another.',
    poem: 'full house crowded kettle welcome',
    test: groupsAre(3, 2),
  },
  {
    name: 'Four of a Kind',
    emoji: '🍀',
    rule: 'Exactly four of your letters match.',
    poem: 'four kind leaf meadow golden',
    test: groupsAre(4, 1),
    tiles: repeatedTiles,
  },
  {
    name: 'Five of a Kind',
    emoji: '🌟',
    rule: 'All five letters are the same.',
    poem: 'five kind stars impossible miracle',
    test: groupsAre(5),
  },
  {
    name: 'Double Letter',
    emoji: '👯',
    rule: 'Two matching letters sit side by side.',
    poem: 'double letter twice balloon giggle',
    test: (roll) => sameStarts(roll, 2).length > 0,
    tiles: (roll) => tilesCovering(sameStarts(roll, 2), 2),
  },
  {
    name: 'Triple Letter',
    emoji: '🔱',
    rule: 'Three matching letters sit side by side.',
    poem: 'triple letter trident brrr encore',
    test: (roll) => sameStarts(roll, 3).length > 0,
    tiles: (roll) => tilesCovering(sameStarts(roll, 3), 3),
  },
  {
    name: 'Bookends',
    emoji: '📚',
    rule: 'Your first and last letters match.',
    poem: 'book ends shelf dusty begin',
    test: ({ letters }) => letters[0] === letters[4],
    tiles: () => [0, 4],
  },
  {
    name: 'Palindrome',
    emoji: '🔁',
    rule: 'Your roll reads the same forwards and backwards.',
    poem: 'palindrome kayak noon again wow',
    test: ({ letters }) => letters[0] === letters[4] && letters[1] === letters[3],
  },
  {
    name: 'Ping-Pong',
    emoji: '🏓',
    rule: 'Two letters bounce back and forth, like ABABA.',
    poem: 'ping pong bounce table forever',
    test: ({ letters: [a, b, c, d, e] }) => a !== b && a === c && c === e && b === d,
  },
]);
