import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readDictionaryData } from '../../scripts/dictionary-data';
import { readRot13List } from '../../scripts/rot13';
import { badgeById, scoreRoll } from '../../src/game';
import { createDictionary } from '../../src/game/dictionary';

const dataFolder = join(import.meta.dirname, '..', '..', 'data');

export const blockedTerms = () => readRot13List(join(dataFolder, 'blocked.rot13.txt'));
export const excludedWords = () => readRot13List(join(dataFolder, 'excluded.rot13.txt'));
export const dataLines = (file: string) =>
  readFileSync(join(dataFolder, file), 'utf8').trim().split('\n');

export const dictionary = createDictionary(readDictionaryData());

export const ids = (letters: string) => scoreRoll(letters).badges.map((badge) => badge.id);
export const badge = (letters: string, id: string) =>
  scoreRoll(letters).badges.find((earned) => earned.id === id);
export const ep = (id: string) => {
  const info = badgeById(id);
  if (!info) throw new Error(`No badge called ${id}`);
  return info.ep;
};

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
