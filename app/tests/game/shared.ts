import { join } from 'node:path';
import { readRot13List } from '../../scripts/rot13';

export const dataFolder = join(import.meta.dirname, '..', '..', 'data');

/** Decoded from the source list at run time, independently of the shipped filter. Never print these. */
export const blockedTerms = () => readRot13List(join(dataFolder, 'blocked.rot13.txt'));
export const excludedWords = () => readRot13List(join(dataFolder, 'excluded.rot13.txt'));

/** Small repeatable generator (mulberry32), so failures can be reproduced. */
export function seededRandom(seed: number): (max: number) => number {
  let state = seed;
  return (max) => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32) * max);
  };
}
