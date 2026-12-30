import { CATALOG } from './badges';
import { createContext, type RollContext } from './context';
import type { Corrections } from './corrections';
import type { Dictionary } from './dictionary';
import { toNumbers } from './letters';
import { rankRoll, type Ranking } from './ranking';
import type { EarnedBadge, ScoredRoll } from './types';

/** EP for a badge that `count` out of `allowed` rolls earn: 100 divided by its probability. */
export const badgeEp = (count: number, allowed: number) => Math.round((100 * allowed) / count);

export interface Rules {
  dictionary: Dictionary;
  corrections: Corrections;
  epById: ReadonlyMap<string, number>;
  ranking: Ranking;
  rulesetVersion: number;
}

export function scoreWith(rules: Rules, letters: string): ScoredRoll {
  if (!/^[A-Z]{5}$/.test(letters)) throw new Error('A roll must be five capital letters, A to Z');

  const roll = createContext(toNumbers(letters), rules.dictionary, rules.corrections);
  const badges: EarnedBadge[] = [];
  for (const badge of CATALOG) {
    if (!badge.test(roll)) continue;
    const word = badge.word?.(roll);
    badges.push({
      id: badge.id,
      ep: rules.epById.get(badge.id)!,
      tiles: badge.tiles(roll),
      ...(word && { word }),
    });
  }
  // Sorting is stable, so badges with equal EP stay in catalog order.
  badges.sort((a, b) => b.ep - a.ep);

  const ep = badges.reduce((sum, badge) => sum + badge.ep, 0);
  return {
    letters,
    ep,
    ...rankRoll(rules.ranking, ep),
    badges,
    words: wordsIn(letters, roll),
    rulesetVersion: rules.rulesetVersion,
  };
}

function wordsIn(letters: string, { wordStarts }: RollContext): string[] {
  const words = ([5, 4, 3, 2] as const).flatMap((length) =>
    wordStarts[length].map((start) => letters.slice(start, start + length).toLowerCase()),
  );
  return [...new Set(words)];
}
