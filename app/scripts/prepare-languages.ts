/**
 * Rebuilds data/languages/*.txt. Run by hand, only when a word list changes.
 * See data/README.md.
 *
 *   npx tsx scripts/prepare-languages.ts
 *     Takes newly blocked or excluded words out of the committed lists.
 *
 *   npx tsx scripts/prepare-languages.ts <es.txt> <fr.txt> <lexico> <conjugations> <german words>
 *     Starts again from the original lists. Needed to bring a word back.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readOrdinaryWords } from './dictionary-data';
import { fold } from './fold';
import { readRot13List } from './rot13';
import { createWordFilter } from './word-filter';

const LANGUAGES = ['es', 'fr', 'pt', 'de'] as const;
type Lists = Record<(typeof LANGUAGES)[number], string[]>;

const dataFolder = join(import.meta.dirname, '..', 'data');
const listPath = (code: string) => join(dataFolder, 'languages', `${code}.txt`);
const isAllowed = createWordFilter(
  readRot13List(join(dataFolder, 'blocked.rot13.txt')),
  [
    ...readRot13List(join(dataFolder, 'excluded.rot13.txt')),
    ...readRot13List(join(dataFolder, 'excluded-languages.rot13.txt')),
  ],
  readOrdinaryWords(),
);

const readWords = (path: string) => readFileSync(path, 'utf8').split(/\s+/).filter(Boolean);
/** Capitalized Portuguese entries are names. German keeps its capitals, which mark nouns. */
const isLowercase = (word: string) => word === word.toLowerCase();

function readOriginalLists([es, fr, lexicon, conjugations, german]: [
  string,
  string,
  string,
  string,
  string,
]): Lists {
  // The conjugations file is not one word per line, so take every run of letters in it.
  const verbForms = readFileSync(conjugations, 'utf8').match(/\p{L}+/gu) ?? [];
  return {
    es: readWords(es),
    fr: readWords(fr),
    pt: [...readWords(lexicon), ...verbForms].filter(isLowercase),
    de: readWords(german),
  };
}

const readCommittedLists = (): Lists => ({
  es: readWords(listPath('es')),
  fr: readWords(listPath('fr')),
  pt: readWords(listPath('pt')),
  de: readWords(listPath('de')),
});

const sources = process.argv.slice(2);
if (sources.length !== 0 && sources.length !== 5) {
  throw new Error(
    'Usage: tsx scripts/prepare-languages.ts [<es.txt> <fr.txt> <lexico> <conjugations> <german words>]',
  );
}
const lists = sources.length
  ? readOriginalLists(sources as [string, string, string, string, string])
  : readCommittedLists();

mkdirSync(join(dataFolder, 'languages'), { recursive: true });
for (const code of LANGUAGES) {
  const words = [...new Set(lists[code].map(fold))]
    .filter((word) => /^[a-z]{4,5}$/.test(word) && isAllowed(word))
    .sort();
  writeFileSync(listPath(code), `${words.join('\n')}\n`);
  console.log(`${code}: ${words.length} words`);
}
