/**
 * Rebuilds data/words.txt and data/everyday.txt. Run by hand, only when a word list changes.
 * See data/README.md.
 *
 *   npx tsx scripts/prepare-words.ts
 *     Takes newly blocked or excluded words out of the committed lists.
 *
 *   npx tsx scripts/prepare-words.ts <enable1.txt> <scowl "final" folder>
 *     Starts again from the original lists. Needed to bring a word back.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readOrdinaryWords } from './dictionary-data';
import { readRot13List } from './rot13';
import { createWordFilter } from './word-filter';

const CREATOR = 'shawn';
const EVERYDAY_SIZES = [10, 20, 35] as const;

interface WordLists {
  words: Set<string>;
  /** Each familiar word and its SCOWL size. */
  everyday: Map<string, number>;
}

const dataFolder = join(import.meta.dirname, '..', 'data');
const isAllowed = createWordFilter(
  readRot13List(join(dataFolder, 'blocked.rot13.txt')),
  readRot13List(join(dataFolder, 'excluded.rot13.txt')),
  readOrdinaryWords(),
);

const readLines = (path: string) => readFileSync(path, 'latin1').split(/\r?\n/).filter(Boolean);

function readCommittedLists(): WordLists {
  const everyday = readLines(join(dataFolder, 'everyday.txt')).map((line) => {
    const [word, size] = line.split('\t') as [string, string];
    return [word, Number(size)] as const;
  });
  return {
    words: new Set(readLines(join(dataFolder, 'words.txt'))),
    everyday: new Map(everyday),
  };
}

function readOriginalLists(enablePath: string, scowlFolder: string): WordLists {
  const readWords = (path: string) => readLines(path).filter((word) => /^[a-z]+$/.test(word));
  const enable = new Set(readWords(enablePath)).add(CREATOR);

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
  return {
    words: new Set([...enable].filter((word) => word.length >= 2 && word.length <= 5)),
    everyday,
  };
}

const [enablePath, scowlFolder] = process.argv.slice(2);
if (enablePath && !scowlFolder) {
  throw new Error('Usage: tsx scripts/prepare-words.ts [<enable1.txt> <scowl final folder>]');
}
const lists =
  enablePath && scowlFolder ? readOriginalLists(enablePath, scowlFolder) : readCommittedLists();

const words = [...lists.words].filter(isAllowed).sort();
const everyday = [...lists.everyday]
  .filter(([word]) => isAllowed(word))
  .sort(([a], [b]) => (a < b ? -1 : 1));
writeFileSync(join(dataFolder, 'words.txt'), `${words.join('\n')}\n`);
writeFileSync(
  join(dataFolder, 'everyday.txt'),
  `${everyday.map((entry) => entry.join('\t')).join('\n')}\n`,
);
console.log(`${words.length} words, ${everyday.length} everyday words`);
