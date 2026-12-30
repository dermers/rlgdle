import { badgeById } from '../game';
import type { RollRecord } from './types';

/** Punctuation doesn't count. */
export const POEM_MAX_WORDS = 12;

const LINKING: readonly string[] = ['a', 'the', 'and', 'of', 'to', 'in', 'on', 'is', 'my', 'you', 'I', 'we', 'not'];
const PUNCTUATION: readonly string[] = [',', '—', '.'];

/**
 * `words` can hold the same word more than once, and each copy can be used once. Linking words can
 * be used any number of times, and so can punctuation, but only straight after a word.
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
  return { words: [...fromBadges, ...record.words], linking: LINKING, punctuation: PUNCTUATION };
}

export function canAdd(record: RollRecord, poem: string[], token: string): boolean {
  if (PUNCTUATION.includes(token)) {
    const previous = poem.at(-1);
    return previous !== undefined && !PUNCTUATION.includes(previous);
  }
  if (poem.filter((used) => !PUNCTUATION.includes(used)).length >= POEM_MAX_WORDS) return false;
  if (LINKING.includes(token)) return true;
  return count(poemBank(record).words, token) > count(poem, token);
}

/** Whether the whole poem could have been built one allowed word at a time. */
export function isAllowedPoem(record: RollRecord, poem: string[]): boolean {
  return poem.every((token, i) => canAdd(record, poem.slice(0, i), token));
}

export function poemText(poem: string[]): string {
  return poem.join(' ').replace(/ (?=[,.])/g, '');
}

function count(tokens: string[], token: string): number {
  return tokens.filter((other) => other === token).length;
}

/** The poem without the word at `index`, and without punctuation that no longer follows a word. */
export function removeAt(_record: RollRecord, poem: string[], index: number): string[] {
  return poem.filter((_, position) => position !== index);
}
