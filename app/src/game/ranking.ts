import type { Percentile, Tier } from './types';

/** Lowest EP that shows each label, and lowest EP for each tier. Both run from low EP to high. */
export interface Ranking {
  labels: [lowestEp: number, side: Percentile['side'], percent: string][];
  tiers: [lowestEp: number, tier: Tier][];
}

/**
 * The largest share of rolls, in percent, that each tier reaches down to.
 * The table on the About page (src/ui/screens/About.tsx) repeats these and the ones in `badgeTier`.
 */
const TOP_TIERS: [percent: number, tier: Tier][] = [
  [1, 'mythic'],
  [5, 'legendary'],
  [10, 'epic'],
  [25, 'rare'],
  [50, 'uncommon'],
];
const SCRAP_PERCENT = 1;

const isWithin = (part: number, whole: number, percent: number) => part * 100 <= whole * percent;

/**
 * A share as a percentage with two significant figures, always rounded up: a roll shown as
 * "top 1%" really is in the top 1%, so labels and tiers can't disagree.
 */
export function percentLabel(part: number, whole: number): string {
  // Whole-number arithmetic, because rounding error at a boundary would change the label.
  const percent = 100n * BigInt(part);
  const total = BigInt(whole);
  let decimals = 0n;
  while (percent * 10n ** decimals < 10n * total) decimals++;
  const digits = (percent * 10n ** decimals + total - 1n) / total;
  const text = String(digits).padStart(Number(decimals) + 1, '0');
  if (decimals === 0n) return text;
  const point = text.length - Number(decimals);
  return `${text.slice(0, point)}.${text.slice(point)}`.replace(/\.?0+$/, '');
}

/** Ranks every allowed roll's EP. Sorts the array it is given. */
export function buildRanking(totals: Int32Array): Ranking {
  totals.sort();
  const whole = totals.length;
  const ranking: Ranking = { labels: [], tiers: [] };

  for (let start = 0, end = 0; start < whole; start = end) {
    const ep = totals[start]!;
    while (end < whole && totals[end] === ep) end++;
    const orHigher = whole - start;
    const orLower = end;

    const side = isWithin(orHigher, whole, 50) ? 'top' : 'bottom';
    // Rolls tied across the midpoint have over half at or below them too, so stop at 50.
    const percent =
      side === 'bottom' && !isWithin(orLower, whole, 50)
        ? '50'
        : percentLabel(side === 'top' ? orHigher : orLower, whole);
    const label = ranking.labels.at(-1);
    if (label?.[1] !== side || label[2] !== percent) ranking.labels.push([ep, side, percent]);

    const tier = tierOfRank(orHigher, orLower, whole);
    if (ranking.tiers.at(-1)?.[1] !== tier) ranking.tiers.push([ep, tier]);
  }
  return ranking;
}

function tierOfRank(orHigher: number, orLower: number, whole: number): Tier {
  for (const [percent, tier] of TOP_TIERS) if (isWithin(orHigher, whole, percent)) return tier;
  return isWithin(orLower, whole, SCRAP_PERCENT) ? 'scrap' : 'common';
}

/** The last entry an EP total reaches. Totals below the lowest get the lowest entry. */
function lastReached<Entry extends [number, ...unknown[]]>(entries: Entry[], ep: number): Entry {
  return entries.findLast(([lowestEp]) => lowestEp <= ep) ?? entries[0]!;
}

export function rankRoll(ranking: Ranking, ep: number): { tier: Tier; percentile: Percentile } {
  const [, side, percent] = lastReached(ranking.labels, ep);
  const [, tier] = lastReached(ranking.tiers, ep);
  return { tier, percentile: { side, percent } };
}

/** A badge's tier goes by how likely it is, not by rank. The About page repeats these numbers. */
export function badgeTier(probability: number): Tier {
  if (probability > 0.1) return 'common';
  if (probability >= 0.01) return 'uncommon';
  if (probability >= 0.001) return 'rare';
  if (probability >= 0.0001) return 'epic';
  if (probability >= 0.00001) return 'legendary';
  return 'mythic';
}
