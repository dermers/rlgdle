import type { Tier } from '../../game';
import { TIER_NAMES } from '../tiers';

export function TierChip({ tier }: { tier: Tier }) {
  return (
    <span className="tier-chip" data-tier={tier}>
      {TIER_NAMES[tier]}
    </span>
  );
}
