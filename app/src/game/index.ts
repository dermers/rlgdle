import dictionaryData from '../generated/dictionary.json';
import odds from '../generated/odds.json';
import rankingData from '../generated/ranking.json';
import { CATALOG } from './badges';
import { createSearchCorrections } from './corrections';
import { createDictionary } from './dictionary';
import { createGuard, drawLetters, secureRandom } from './guard';
import { toNumbers } from './letters';
import { badgeTier, type Ranking } from './ranking';
import { badgeEp, scoreWith, type Rules } from './score';
import type { BadgeInfo, ScoredRoll } from './types';

export type * from './types';
export { secureRandom };

/** Raise this whenever a released rule, badge or word list changes. Saved rolls record it. */
export const RULESET_VERSION = 1;

const counts: Record<string, number> = odds.counts;

export const BADGES: readonly BadgeInfo[] = CATALOG.map(
  ({ id, name, emoji, group, rule, poemWords }) => {
    const count = counts[id]!;
    const probability = count / odds.allowed;
    return {
      id,
      name,
      emoji,
      group,
      rule,
      poemWords,
      tier: badgeTier(probability),
      ep: badgeEp(count, odds.allowed),
      probability,
    };
  },
);

const badgesById = new Map(BADGES.map((badge) => [badge.id, badge]));

/** Undefined for a badge that has been retired, which old saves may still mention. */
export const badgeById = (id: string): BadgeInfo | undefined => badgesById.get(id);

/** The tier a badge had when it was earned, worked out from its saved EP. Survives catalog changes. */
export const earnedTier = (ep: number): BadgeInfo['tier'] => badgeTier(100 / ep);

/** The five numbers behind a badge that adds letters up, or undefined for any other badge. */
export function letterValues(_badgeId: string, _letters: string): number[] | undefined {
  return undefined; // Filled in with the value badges.
}

let rules: Rules | undefined;

/** The word lists take a few milliseconds to index, so that waits until the first roll. */
function loadRules(): Rules {
  const dictionary = createDictionary(dictionaryData);
  return {
    dictionary,
    corrections: createSearchCorrections(dictionary),
    epById: new Map(BADGES.map((badge) => [badge.id, badge.ep])),
    ranking: rankingData as Ranking,
    rulesetVersion: RULESET_VERSION,
  };
}

/** Scores five capital letters. Throws on anything else. */
export function scoreRoll(letters: string): ScoredRoll {
  rules ??= loadRules();
  return scoreWith(rules, letters);
}

const isBlocked = createGuard(dictionaryData.blocked);

/** Whether text of any length has a blocked term in it. Anything but a letter breaks up the text. */
export const containsBlocked = (text: string): boolean => isBlocked(toNumbers(text));

export const randomLetters = (random: (max: number) => number = secureRandom): string =>
  drawLetters(isBlocked, random);
