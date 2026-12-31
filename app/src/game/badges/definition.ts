import type { RollContext, WordLength } from '../context';
import { decode, encode, toNumbers } from '../letters';
import type { BadgeInfo } from '../types';

export interface BadgeDefinition
  extends Pick<BadgeInfo, 'id' | 'name' | 'emoji' | 'group' | 'language' | 'rule' | 'poemWords'> {
  /** Whether a roll earns the badge. Runs millions of times when the odds are built. */
  test(roll: RollContext): boolean;
  /** Which letters to highlight, for a roll that has earned it. */
  tiles(roll: RollContext): number[];
  /** The word it found or corrected to, for a roll that has earned it. */
  word?(roll: RollContext): string | undefined;
  /** What each letter counts for, if the badge adds letters up. */
  letterValue?(letter: number): number;
}

type Written = Pick<
  BadgeDefinition,
  'name' | 'emoji' | 'language' | 'rule' | 'test' | 'word' | 'letterValue'
> & {
  /** Only for a badge renamed after release: the ID it had before, so that players keep it. */
  id?: string;
  /** Separated by spaces. */
  poem: string;
  /** Left out when the whole roll counts. */
  tiles?: BadgeDefinition['tiles'];
};

/** Builds a group of badges. IDs are saved with rolls and must never be reused. */
export const defineBadges = (group: BadgeInfo['group'], badges: Written[]): BadgeDefinition[] =>
  badges.map(({ poem, tiles = allTiles, ...badge }) => ({
    id: badge.name.toLowerCase().replaceAll(' ', '-'),
    ...badge,
    group,
    poemWords: poem.split(' '),
    tiles,
  }));

export const allTiles = () => [0, 1, 2, 3, 4];

export const tilesFrom = (start: number, length: number) =>
  Array.from({ length }, (_, i) => start + i);

export const tilesWhere = (roll: RollContext, matches: (letter: number, tile: number) => boolean) =>
  allTiles().filter((tile) => matches(roll.letters[tile]!, tile));

/** Every tile covered by a stretch of `length` tiles beginning at one of `starts`. */
export const tilesCovering = (starts: readonly number[], length: number) =>
  allTiles().filter((tile) => starts.some((start) => tile >= start && tile < start + length));

/** A badge for rolls made up only of these letters. */
export function onlyFrom(allowed: string) {
  const letters = new Set(toNumbers(allowed));
  return { test: (roll: RollContext) => roll.letters.every((letter) => letters.has(letter)) };
}

export const countOf = (roll: RollContext, letter: number) => {
  let count = 0;
  for (const other of roll.letters) if (other === letter) count++;
  return count;
};

/**
 * Where `length` tiles in a row move by the same single step, up or down.
 * `steps` holds the four moves between neighboring tiles.
 */
export function runStarts(steps: readonly number[], length: number): number[] {
  const starts: number[] = [];
  for (let start = 0; start + length <= 5; start++) {
    const step = steps[start]!;
    if (step !== 1 && step !== -1) continue;
    let matched = 1;
    while (matched < length - 1 && steps[start + matched] === step) matched++;
    if (matched === length - 1) starts.push(start);
  }
  return starts;
}

/** The first word of this length in the roll, reading left to right. */
export const firstWordStart = (roll: RollContext, length: WordLength) =>
  roll.wordStarts[length][0]!;

export const textAt = (roll: RollContext, start: number, length: number) =>
  decode(encode(roll.letters, start, length), length).toLowerCase();

/** The word Typo names: the same as the badge for that kind of mistake, so a roll never suggests two. */
export const typoWord = ({ corrections, code }: RollContext) =>
  corrections.find('swapped', code) ??
  corrections.find('fat-finger', code) ??
  corrections.find('typo', code);
