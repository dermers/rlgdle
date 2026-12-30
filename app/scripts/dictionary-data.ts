import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DictionaryData } from '../src/game/dictionary';
import { encode, stringKey, toNumbers } from '../src/game/letters';
import { readRot13List } from './rot13';

const dataFolder = join(import.meta.dirname, '..', 'data');
const readLines = (file: string) =>
  readFileSync(join(dataFolder, file), 'utf8').split(/\r?\n/).filter(Boolean);

/** Innocent five-letter words that contain a blocked term. */
export const readOrdinaryWords = () => readLines('ordinary.txt');

/** Turns the word files in data/ into the form the site ships. */
export function readDictionaryData(): DictionaryData {
  const everyday = readLines('everyday.txt').map((line) => {
    const [word, size] = line.split('\t') as [string, string];
    return { word, size: Number(size) };
  });
  // A smaller size means a more common word.
  everyday.sort((a, b) => a.size - b.size || (a.word < b.word ? -1 : 1));

  const everydayWords = new Set(everyday.map(({ word }) => word));

  return {
    words: readLines('words.txt')
      .filter((word) => !everydayWords.has(word))
      .join(' '),
    everyday: everyday.map(({ word }) => word).join(' '),
    blocked: readRot13List(join(dataFolder, 'blocked.rot13.txt'))
      .map((term) => stringKey(encode(toNumbers(term)), term.length))
      .sort((a, b) => a - b),
    ordinary: readOrdinaryWords().map((word) => encode(toNumbers(word))),
  };
}
