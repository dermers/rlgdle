import type { BadgeGroup } from '../game';

/** In shelf order. TypeScript complains here if the game gains a group. */
const NAMES: Record<BadgeGroup, string> = {
  words: 'Words',
  languages: 'Languages',
  finds: 'Hidden finds',
  matching: 'Matching letters',
  order: 'Order',
  vowels: 'Vowels',
  keyboard: 'Keyboard',
  themes: 'Themes',
  values: 'Values',
  letters: 'Letters',
  jackpots: 'Jackpots',
};

export const GROUPS = (Object.keys(NAMES) as BadgeGroup[]).map((id) => ({ id, name: NAMES[id] }));
