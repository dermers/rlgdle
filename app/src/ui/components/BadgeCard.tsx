import { badgeById, type EarnedBadge } from '../../game';
import { formatNumber, nameFromId } from '../format';
import { badgeTier } from '../tiers';
import { TierChip } from './TierChip';
import { TileRow } from './Tile';

/** What to say about the word a badge found. Other badges light its letters instead. */
const WORD_NOTES: Record<string, readonly [before: string, after: string]> = {
  typo: ['Did you mean', '?'],
  autocorrect: ['Did you mean', '?'],
  'fat-finger': ['Did you mean', '?'],
  swapped: ['Did you mean', '?'],
  'near-miss': ['Did you mean', '?'],
  backwords: ['Backwards, it’s', '.'],
  scrambled: ['Shuffled, it’s', '.'],
};

interface BadgeCardProps {
  badge: EarnedBadge;
  letters: string;
  isNew: boolean;
}

export function BadgeCard({ badge, letters, isNew }: BadgeCardProps) {
  const info = badgeById(badge.id);
  const tier = badgeTier(badge);
  const note = badge.word ? WORD_NOTES[badge.id] : undefined;
  return (
    <article className="badge" data-tier={tier}>
      <span className="badge-emoji" aria-hidden="true">
        {info?.emoji ?? '🏷️'}
      </span>
      <div className="badge-title">
        <h3>{info?.name ?? nameFromId(badge.id)}</h3>
        <span className="badge-chips">
          <TierChip tier={tier} />
          {isNew && <span className="new-chip">New</span>}
        </span>
      </div>
      <p className="badge-ep">+{formatNumber(badge.ep)} EP</p>
      <div className="badge-body">
        {info && <p className="badge-rule">{info.rule}</p>}
        {note && (
          <p className="badge-note">
            {note[0]} <strong>{badge.word?.toUpperCase()}</strong>
            {note[1]}
          </p>
        )}
        <TileRow letters={letters} size="mini" tier={tier} lit={badge.tiles} />
      </div>
    </article>
  );
}
