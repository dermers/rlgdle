/** Shared shapes for the game rules. Nothing here may depend on the browser. */

import type { Language } from './languages';

export type Tier = 'scrap' | 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type BadgeGroup =
  | 'words'
  | 'languages'
  | 'finds'
  | 'matching'
  | 'order'
  | 'vowels'
  | 'keyboard'
  | 'themes'
  | 'values'
  | 'letters'
  | 'jackpots';

export interface EarnedBadge {
  id: string;
  ep: number;
  /** Positions (0 to 4) to highlight, in ascending order. */
  tiles: number[];
  /** Lowercase word this badge found or corrected to, if any. */
  word?: string;
}

export interface Percentile {
  side: 'top' | 'bottom';
  /** Ready to display, without the % sign: "0.31". */
  percent: string;
}

export interface ScoredRoll {
  /** Five uppercase letters. */
  letters: string;
  ep: number;
  tier: Tier;
  percentile: Percentile;
  /** Highest EP first; ties in catalog order. */
  badges: EarnedBadge[];
  /** Lowercase words found in the roll, longest first, no repeats. */
  words: string[];
  rulesetVersion: number;
}

export interface BadgeInfo {
  id: string;
  name: string;
  emoji: string;
  group: BadgeGroup;
  /** For a badge that names a word in another language. */
  language?: Language;
  /** One plain sentence describing how to earn it. */
  rule: string;
  poemWords: readonly string[];
  tier: Tier;
  ep: number;
  /** Share of allowed rolls that earn it, from 0 to 1. */
  probability: number;
}
