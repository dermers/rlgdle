import { poemBank } from './poem';
import type { RollRecord } from './types';

export const HAND_SIZE = 12;

/** The words from badges, without any already in the letters. The order depends only on the roll. */
export function shuffledBadgeWords(record: RollRecord): string[] {
  const words = poemBank(record).words.filter((word) => !record.words.includes(word));
  const random = randomFrom(record.day + record.letters);
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [words[i], words[j]] = [words[j]!, words[i]!];
  }
  return words;
}

/** One hand of words. Later turns carry on through the list, then start again. */
export function dealHand(words: readonly string[], turn: number): string[] {
  const size = Math.min(HAND_SIZE, words.length);
  return Array.from({ length: size }, (_, i) => words[(turn * size + i) % words.length]!);
}

/** Repeatable random numbers from 0 to 1 (FNV-1a, then mulberry32). */
function randomFrom(text: string): () => number {
  let state = 0x811c9dc5;
  for (const char of text) state = Math.imul(state ^ char.charCodeAt(0), 0x01000193);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
