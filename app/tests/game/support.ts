import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readDictionaryData } from '../../scripts/dictionary-data';
import { badgeById, scoreRoll } from '../../src/game';
import { createDictionary } from '../../src/game/dictionary';
import { dataFolder } from './shared';

export * from './shared';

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
