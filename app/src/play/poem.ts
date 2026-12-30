import { badgeById } from '../game';
import type { RollRecord } from './types';

/** Punctuation doesn't count. */
export const POEM_MAX_WORDS = 12;

const LINKING: readonly string[] =
  'a the and of to in on is my you I we not with for but it be that are your so'.split(' ');
const PUNCTUATION: readonly string[] = [',', '—', '.'];

/**
 * Each of `words` can be used once. Linking words can be used any number of times, and so can
 * punctuation, but only straight after a word.
 */
export function poemBank(record: RollRecord): {
  words: string[];
  linking: readonly string[];
  punctuation: readonly string[];
} {
  const fromBadges = record.badges.flatMap(({ id, word }) => [
    ...(badgeById(id)?.poemWords ?? []),
    ...(word === undefined ? [] : [word]),
  ]);
  // Words in the saved poem stay available, even if the badge they came from has since gone.
  const words = new Set([...fromBadges, ...record.words, ...record.poem]);
  for (const token of [...LINKING, ...PUNCTUATION]) words.delete(token);
  return { words: [...words], linking: LINKING, punctuation: PUNCTUATION };
}

export function canAdd(record: RollRecord, poem: string[], token: string): boolean {
  if (PUNCTUATION.includes(token)) return followsWord(poem);
  if (poem.filter((used) => !PUNCTUATION.includes(used)).length >= POEM_MAX_WORDS) return false;
  if (LINKING.includes(token)) return true;
  return !poem.includes(token) && poemBank(record).words.includes(token);
}

/** Whether the next token would come straight after a word. */
function followsWord(poem: string[]): boolean {
  const previous = poem.at(-1);
  return previous !== undefined && !PUNCTUATION.includes(previous);
}

/** Whether the whole poem could have been built one allowed word at a time. */
export function isAllowedPoem(record: RollRecord, poem: string[]): boolean {
  return poem.every((token, i) => canAdd(record, poem.slice(0, i), token));
}

export function poemText(poem: string[]): string {
  return poem.join(' ').replace(/ (?=[,.])/g, '');
}

/** The poem without the word at `index`, and without punctuation that no longer follows a word. */
export function removeAt(_record: RollRecord, poem: string[], index: number): string[] {
  const kept: string[] = [];
  for (const token of poem.toSpliced(index, 1)) {
    if (!PUNCTUATION.includes(token) || followsWord(kept)) kept.push(token);
  }
  return kept;
}
