import dictionaryData from '../generated/dictionary.json';
import odds from '../generated/odds.json';
import rankingData from '../generated/ranking.json';
import { CATALOG } from './badges';
import { createSearchCorrections } from './corrections';
import { createDictionary } from './dictionary';
import { createGuard, createRollGuard, drawLetters, secureRandom } from './guard';
import { ROLL_LENGTH, toNumbers } from './letters';
import { shiftSteps } from './lookalikes';
import { badgeTier, type Ranking } from './ranking';
import { describeBadge, scoreWith, type Rules } from './score';
import { wordPoints } from './scrabble';
import type { BadgeInfo, ScoredRoll } from './types';

export type * from './types';
export { secureRandom, shiftSteps, wordPoints };

/** Raise this whenever a released rule, badge or word list changes. Saved rolls record it. */
export const RULESET_VERSION = 3;

export const BADGES: readonly BadgeInfo[] = CATALOG.map((badge) => describeBadge(badge, odds));

const badgesById = new Map(BADGES.map((badge) => [badge.id, badge]));

/** Undefined for a badge that has been retired, which old saves may still mention. */
export const badgeById = (id: string): BadgeInfo | undefined => badgesById.get(id);

/** The tier a badge had when it was earned, worked out from its saved EP. Survives catalog changes. */
export const earnedTier = (ep: number): BadgeInfo['tier'] => badgeTier(100 / ep);

/** The five numbers behind a badge that adds letters up, or undefined for any other badge. */
export function letterValues(badgeId: string, letters: string): number[] | undefined {
  const valueOf = CATALOG.find((badge) => badge.id === badgeId)?.letterValue;
  return valueOf && toNumbers(letters).map(valueOf);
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

/** Whether an everyday five-letter word starts with these four letters. */
export function canStillSpell(firstFour: string): boolean {
  rules ??= loadRules();
  const start = firstFour.toLowerCase();
  return rules.dictionary.everyday.some((word) => word.length === 5 && word.startsWith(start));
}

const isBlocked = createGuard(dictionaryData.blocked);

const cannotBeRolled = createRollGuard(dictionaryData);

/** Whether text of any length has a blocked term in it. Anything but a letter breaks up the text. */
export const containsBlocked = (text: string): boolean => isBlocked(toNumbers(text));

/** Whether the site may show a word by itself. A few ordinary five-letter words contain a blocked term. */
export const canName = (word: string): boolean =>
  !containsBlocked(word) || (word.length === ROLL_LENGTH && !cannotBeRolled(toNumbers(word)));

export const randomLetters = (random: (max: number) => number = secureRandom): string =>
  drawLetters(cannotBeRolled, random);
