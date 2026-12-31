import { createCrickets } from './crickets';
import type { BadgeDefinition } from './definition';
import { FIND_BADGES } from './finds';
import { JACKPOT_BADGES } from './jackpots';
import { KEYBOARD_BADGES } from './keyboard';
import { LANGUAGE_BADGES } from './languages';
import { LETTER_BADGES } from './letters';
import { MATCHING_BADGES } from './matching';
import { ORDER_BADGES } from './order';
import { THEME_BADGES } from './themes';
import { VALUE_BADGES } from './values';
import { VOWEL_BADGES } from './vowels';
import { WORD_BADGES } from './words';

export type { BadgeDefinition };

/** Every badge, in the order the collection shows them. */
export const CATALOG: readonly BadgeDefinition[] = [
  ...WORD_BADGES,
  ...LANGUAGE_BADGES,
  ...FIND_BADGES,
  ...MATCHING_BADGES,
  ...ORDER_BADGES,
  ...VOWEL_BADGES,
  ...KEYBOARD_BADGES,
  ...THEME_BADGES,
  ...createCrickets(() => CATALOG),
  ...VALUE_BADGES,
  ...LETTER_BADGES,
  ...JACKPOT_BADGES,
];
