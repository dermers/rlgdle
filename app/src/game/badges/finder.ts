import type { RollContext } from '../context';
import { decode, encode, stringKey, toNumbers } from '../letters';
import { tilesFrom, tilesWhere } from './definition';

interface Match {
  finder: number;
  start: number;
  length: number;
}

/** Everywhere to look in a roll: longest first, then left to right. */
const PLACES = [5, 4, 3, 2].flatMap((length) =>
  tilesFrom(0, 6 - length).map((start) => ({ start, length })),
);

/**
 * Which finders look for each string. With over fifty lists, one shared index means ten lookups per
 * roll instead of hundreds.
 */
const findersByKey = new Map<number, number[]>();
let finderCount = 0;

let latestRoll: RollContext | undefined;
let latestMatches: Match[] = [];

/** Every list entry in the roll, from any list. Remembers the last roll, as each badge asks in turn. */
function matchesIn(roll: RollContext): Match[] {
  if (roll === latestRoll) return latestMatches;
  latestRoll = roll;
  latestMatches = [];
  for (const { start, length } of PLACES) {
    const finders = findersByKey.get(stringKey(encode(roll.letters, start, length), length));
    if (!finders) continue;
    for (const finder of finders) latestMatches.push({ finder, start, length });
  }
  return latestMatches;
}

function createFinder(entries: readonly string[]) {
  const finder = finderCount++;
  for (const entry of entries) {
    const key = stringKey(encode(toNumbers(entry)), entry.length);
    findersByKey.set(key, [...(findersByKey.get(key) ?? []), finder]);
  }
  const isOurs = (match: Match) => match.finder === finder;
  return {
    test: (roll: RollContext) => matchesIn(roll).some(isOurs),
    first: (roll: RollContext) => matchesIn(roll).find(isOurs)!,
    all: (roll: RollContext) => matchesIn(roll).filter(isOurs),
  };
}

/** Rules for a badge that finds a word, names it and adds it to the poem bank. */
export function findWord(entries: readonly string[]) {
  const { test, first } = createFinder(entries);
  return {
    test,
    tiles: (roll: RollContext) => {
      const { start, length } = first(roll);
      return tilesFrom(start, length);
    },
    word: (roll: RollContext) => {
      const { start, length } = first(roll);
      return decode(encode(roll.letters, start, length), length).toLowerCase();
    },
  };
}

/** Rules for a badge that finds letters that aren't a word. It highlights every match. */
export function findLetters(entries: readonly string[]) {
  const { test, all } = createFinder(entries);
  return {
    test,
    tiles: (roll: RollContext) => {
      const found = all(roll);
      return tilesWhere(roll, (_, tile) =>
        found.some(({ start, length }) => tile >= start && tile < start + length),
      );
    },
  };
}
