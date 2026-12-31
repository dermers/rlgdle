import { badgeById, type BadgeInfo, type EarnedBadge, type ScoredRoll } from '../game';

/**
 * The badges worth leading with, highest EP first. Nearly every roll has several letter badges, so
 * they are used only when there is nothing else. Badges that no longer exist can't be named, so
 * they are left out. A word in several languages leads once, with its rarest badge.
 */
export function topBadges({ badges }: Pick<ScoredRoll, 'badges'>, count = 3): { earned: EarnedBadge; info: BadgeInfo }[] {
  const known = badges.flatMap((earned) => {
    const info = badgeById(earned.id);
    return info ? [{ earned, info }] : [];
  });
  const words = new Set<string>();
  const leading = known.filter(({ earned: { word }, info }) => {
    if (info.group !== 'languages' || word === undefined) return true;
    const isNew = !words.has(word);
    words.add(word);
    return isNew;
  });
  const isLetter = ({ info }: { info: BadgeInfo }) => info.group === 'letters';
  return [...leading.filter((badge) => !isLetter(badge)), ...leading.filter(isLetter)].slice(0, count);
}
