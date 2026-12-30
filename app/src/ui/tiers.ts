import { badgeById, type EarnedBadge, type Percentile, type Tier } from '../game';

export const TIER_NAMES: Record<Tier, string> = {
  scrap: 'Scrap',
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  mythic: 'Mythic',
};

export function badgeTier(badge: EarnedBadge | undefined): Tier {
  return (badge && badgeById(badge.id)?.tier) ?? 'common';
}

/** Tiers that get a celebration. */
export function isBigTier(tier: Tier): boolean {
  return tier === 'epic' || tier === 'legendary' || tier === 'mythic';
}

export function percentileText({ side, percent }: Percentile): string {
  return `${side === 'top' ? 'Top' : 'Bottom'} ${percent}%`;
}
