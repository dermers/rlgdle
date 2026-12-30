/**
 * Rebuilds data/words.txt and data/everyday.txt from the original word lists.
 * Run by hand, only when a source list or an exclusion changes. See data/README.md.
 *
 *   npx tsx scripts/prepare-words.ts <enable1.txt> <scowl "final" folder>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readRot13List } from './rot13';

const CREATOR = 'shawn';
const EVERYDAY_SIZES = [10, 20, 35] as const;

const [enablePath, scowlFolder] = process.argv.slice(2);
if (!enablePath || !scowlFolder) {
  throw new Error('Usage: tsx scripts/prepare-words.ts <enable1.txt> <scowl final folder>');
}

const dataFolder = join(import.meta.dirname, '..', 'data');
const blocked = readRot13List(join(dataFolder, 'blocked.rot13.txt'));
const excluded = new Set(readRot13List(join(dataFolder, 'excluded.rot13.txt')));

const readWords = (path: string) =>
  readFileSync(path, 'latin1').split(/\r?\n/).filter((word) => /^[a-z]+$/.test(word));
const isClean = (word: string) =>
  !excluded.has(word) && !blocked.some((term) => word.includes(term));

const enable = new Set(readWords(enablePath).filter(isClean));

enable.add(CREATOR);
const words = [...enable].filter((word) => word.length >= 2 && word.length <= 5);

const everyday = new Map<string, number>();
for (const size of EVERYDAY_SIZES) {
  for (const list of ['english', 'american']) {
    for (const word of readWords(join(scowlFolder, `${list}-words.${size}`))) {
      if (word.length >= 4 && word.length <= 6 && enable.has(word) && !everyday.has(word)) {
        everyday.set(word, size);
      }
    }
  }
}
everyday.set(CREATOR, EVERYDAY_SIZES.at(-1)!);

const lines = [...everyday].sort(([a], [b]) => (a < b ? -1 : 1)).map((entry) => entry.join('\t'));
writeFileSync(join(dataFolder, 'words.txt'), `${words.sort().join('\n')}\n`);
writeFileSync(join(dataFolder, 'everyday.txt'), `${lines.join('\n')}\n`);
console.log(`${words.length} words, ${everyday.size} everyday words`);
