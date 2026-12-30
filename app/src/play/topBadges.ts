import { badgeById, type BadgeInfo, type EarnedBadge, type ScoredRoll } from '../game';

/**
 * The badges worth leading with, highest EP first. Nearly every roll has several letter badges, so
 * they are used only when there is nothing else. Badges that no longer exist can't be named, so
 * they are left out.
 */
export function topBadges({ badges }: Pick<ScoredRoll, 'badges'>, count = 3): { earned: EarnedBadge; info: BadgeInfo }[] {
  const known = badges.flatMap((earned) => {
    const info = badgeById(earned.id);
    return info ? [{ earned, info }] : [];
  });
  const isLetter = ({ info }: { info: BadgeInfo }) => info.group === 'letters';
  return [...known.filter((badge) => !isLetter(badge)), ...known.filter(isLetter)].slice(0, count);
}
