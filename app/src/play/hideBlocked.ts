import { canName } from '../game';
import { removeAt } from './poem';
import type { RollRecord, Save } from './types';

/** Longer words from a badge's own list were chosen by hand, and only contain a blocked term by chance. */
const LONGEST_TERM = 5;

function cleanRoll(roll: RollRecord): RollRecord {
  const found = new Set([...roll.words, ...roll.badges.map(({ word }) => word)]);
  const badges = roll.badges.map((badge) => {
    if (badge.word === undefined || canName(badge.word)) return badge;
    const { word: _, ...rest } = badge;
    return rest;
  });
  let { poem } = roll;
  for (let i = poem.length - 1; i >= 0; i--) {
    const token = poem[i];
    if (token && (token.length <= LONGEST_TERM || found.has(token)) && !canName(token)) poem = removeAt(poem, i);
  }
  return { ...roll, badges, words: roll.words.filter(canName), poem };
}

/**
 * The save as the site shows it. A word that was fine when a roll was saved may have been blocked since.
 * The roll keeps its letters, badges and EP, and the stored save keeps everything.
 */
export const hideBlocked = (save: Save): Save => ({ ...save, rolls: save.rolls.map(cleanRoll) });
