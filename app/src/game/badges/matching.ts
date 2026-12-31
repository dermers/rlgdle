import type { RollContext } from '../context';
import { letterNumber } from '../letters';
import { countOf, defineBadges, tilesCovering, tilesWhere } from './definition';
import { findLetters } from './finder';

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

/** Where a pair of letters and its repeat start, if they don't overlap. */
const chorusStarts = ({ letters }: RollContext) =>
  [[0, 2], [0, 3], [1, 3]].find(
    ([first, second]) =>
      letters[first!] === letters[second!] && letters[first! + 1] === letters[second! + 1],
  );

/** Where four letters in a row make a palindrome. */
const mirroredFours = ({ letters }: RollContext) =>
  [0, 1].filter(
    (start) =>
      letters[start] === letters[start + 3] && letters[start + 1] === letters[start + 2],
  );

/** Where a letter appears again two tiles later, with a different one between. */
const hopStarts = ({ letters }: RollContext) =>
  [0, 1, 2].filter(
    (start) => letters[start] === letters[start + 2] && letters[start] !== letters[start + 1],
  );

const Z = letterNumber('Z');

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
    poem: 'two pair socks dancing squeak',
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
    poem: 'book ends shelf dusty start',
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
  {
    name: 'Chorus',
    emoji: '🎸',
    rule: 'The same two letters, side by side, show up twice without sharing a tile, like ABCAB.',
    poem: 'chorus guitar crowd repeat sing',
    test: (roll) => chorusStarts(roll) !== undefined,
    tiles: (roll) => tilesCovering(chorusStarts(roll)!, 2),
  },
  {
    name: 'Club Sandwich',
    emoji: '🥪',
    rule: 'Your middle three letters match, with something different at each end.',
    poem: 'club sandwich toast pickle stacked',
    test: ({ letters: [a, b, c, d, e] }) => b === c && c === d && a !== b && e !== b,
    tiles: () => [1, 2, 3],
  },
  {
    name: 'Dancing Queen',
    emoji: '🕺',
    rule: 'Four letters in a row read the same both ways, like ABBA.',
    poem: 'dancing queen glitter disco spin',
    test: (roll) => mirroredFours(roll).length > 0,
    tiles: (roll) => tilesCovering(mirroredFours(roll), 4),
  },
  {
    name: 'Hopscotch',
    emoji: '🦘',
    rule: 'Two matching letters have a different letter between them, like ABA.',
    poem: 'hopscotch skip chalk sidewalk leap',
    test: (roll) => hopStarts(roll).length > 0,
    tiles: (roll) => {
      const starts = hopStarts(roll);
      return tilesWhere(roll, (_, tile) => starts.includes(tile) || starts.includes(tile - 2));
    },
  },
  {
    name: 'Googly Eyes',
    emoji: '👀',
    rule: 'Two Os sit side by side, staring at you.',
    poem: 'googly eyes staring blink glue',
    ...findLetters(['OO']),
  },
  {
    name: 'Snooze',
    emoji: '😴',
    rule: 'You have two or more Zs.',
    poem: 'snooze pillow dream blanket mumble',
    test: (roll) => countOf(roll, Z) >= 2,
    tiles: (roll) => tilesWhere(roll, (letter) => letter === Z),
  },
]);
