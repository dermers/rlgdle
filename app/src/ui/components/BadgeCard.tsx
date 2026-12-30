import { badgeById, containsBlocked, letterValues, type EarnedBadge } from '../../game';
import { formatNumber, nameFromId } from '../format';
import { litPieces } from '../result';
import { badgeTier } from '../tiers';
import { TierChip } from './TierChip';
import { TileRow } from './Tile';

/** What to say about the word a badge found. Other badges light its letters instead. */
const WORD_NOTES: Record<string, readonly [before: string, after: string]> = {
  typo: ['Did you mean', '?'],
  autocorrect: ['Did you mean', '?'],
  'fat-finger': ['Did you mean', '?'],
  swapped: ['Did you mean', '?'],
  'near-miss': ['Four of your letters are close to', '.'],
  backwords: ['You found', ', right to left.'],
  scrambled: ['Shuffled, it’s', '.'],
};

function noteFor({ id, word, tiles }: EarnedBadge, letters: string) {
  if (badgeById(id)?.group === 'finds') {
    const pieces = word ? [word.toUpperCase()] : litPieces(letters, tiles);
    // State codes can overlap, like MI and IN in MIN, which the lit tiles show better than a sentence.
    if (id === 'road-trip' && pieces.some((piece) => piece.length > 2)) return undefined;
    return { before: 'You found', word: pieces.join(' and '), after: '.' };
  }
  const note = WORD_NOTES[id];
  return note && word ? { before: note[0], word: word.toUpperCase(), after: note[1] } : undefined;
}

/** Lights the whole roll when the badge's own tiles would pick a blocked term out of a word like SPICE. */
function tilesToLight({ tiles }: EarnedBadge, letters: string): number[] {
  return litPieces(letters, tiles).some(containsBlocked) ? [...letters].map((_, i) => i) : tiles;
}

interface BadgeCardProps {
  badge: EarnedBadge;
  letters: string;
  isNew: boolean;
}

export function BadgeCard({ badge, letters, isNew }: BadgeCardProps) {
  const info = badgeById(badge.id);
  const tier = badgeTier(badge);
  const note = noteFor(badge, letters);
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
            {note.before} <strong>{note.word}</strong>
            {note.after}
          </p>
        )}
        <TileRow letters={letters} size="mini" tier={tier} lit={tilesToLight(badge, letters)} values={letterValues(badge.id, letters)} />
      </div>
    </article>
  );
}
