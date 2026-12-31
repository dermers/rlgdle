import { encode, ROLL_LENGTH, stringKey, toNumbers } from './letters';
import { wordPoints } from './scrabble';

export interface BestPlay {
  readonly word: string;
  readonly points: number;
}

/** The 26 ways to pick two or more of the tiles, each as ascending positions. */
const GROUPS = Array.from({ length: 2 ** ROLL_LENGTH }, (_, mask) =>
  [...Array(ROLL_LENGTH).keys()].filter((position) => mask & (1 << position)),
).filter((group) => group.length >= 2);

const ascending = (a: number, b: number) => a - b;

/** `words` run from most to least familiar, which settles ties. */
export function createBestPlays(
  words: readonly string[],
): (letters: readonly number[]) => BestPlay | undefined {
  // Best first. The sort is stable, so equal points stay in order of familiarity.
  const plays = words
    .map((word) => ({ word, points: wordPoints(word) }))
    .sort((a, b) => b.points - a.points);

  // The place in `plays` of the best word for each set of letters.
  const places = new Map<number, number>();
  plays.forEach(({ word }, place) => {
    const code = encode(toNumbers(word).sort(ascending));
    const key = stringKey(code, word.length);
    if (!places.has(key)) places.set(key, place);
  });

  return (letters) => {
    // Sorted once, so every group of positions is already in order.
    const sorted = [...letters].sort(ascending);
    let best = plays.length;
    // Plain loops: this runs for every possible roll, so a group must allocate nothing.
    for (const group of GROUPS) {
      let code = 0;
      for (const position of group) code = code * 26 + sorted[position]!;
      const place = places.get(stringKey(code, group.length));
      if (place !== undefined && place < best) best = place;
    }
    return plays[best];
  };
}

/** Tiles that spell the word, leftmost when a letter repeats, in ascending order. */
export function tilesFor(word: string, letters: readonly number[]): number[] {
  const tiles: number[] = [];
  for (const letter of toNumbers(word)) {
    tiles.push(letters.findIndex((tile, i) => tile === letter && !tiles.includes(i)));
  }
  return tiles.sort(ascending);
}
