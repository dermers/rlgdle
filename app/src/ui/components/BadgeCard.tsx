import { badgeById, canName, containsBlocked, letterValues, shiftSteps, wordPoints, type EarnedBadge } from '../../game';
import { formatNumber, nameFromId, plural } from '../format';
import { litPieces } from '../result';
import { badgeTier } from '../tiers';
import { TierChip } from './TierChip';
import { TileRow } from './Tile';

/** The text on either side of the word a badge found. Some depend on the roll and the word. */
type Wording = (word: string, letters: string) => readonly [before: string, after: string];

const didYouMean: Wording = () => ['Did you mean', '?'];
const youFound: Wording = () => ['You found', '.'];

const shifted: Wording = (word, letters) => {
  const steps = shiftSteps(letters, word);
  // Halfway round the alphabet, both ways are the same.
  const way = steps === 13 ? '' : steps > 0 ? ' forward' : ' back';
  return [`Shifted ${plural(Math.abs(steps), 'step')}${way}, it’s`, '.'];
};

/** What to say about the word a badge found. Other badges light its letters instead. */
const WORD_NOTES: Record<string, Wording> = {
  typo: didYouMean,
  autocorrect: didYouMean,
  'fat-finger': didYouMean,
  swapped: didYouMean,
  'near-miss': () => ['Four of your letters are close to', '.'],
  backwords: () => ['You found', ', right to left.'],
  scrambled: () => ['Shuffled, it’s', '.'],
  'best-play': (word) => ['Your best play is', `, for ${wordPoints(word)} points.`],
  'wrong-number': () => ['On an old phone, that’s', '.'],
  'secret-decoder': shifted,
  'stepping-stones': () => ['Every other letter spells', '.'],
};

function noteFor({ id, word, tiles }: EarnedBadge, letters: string) {
  const group = badgeById(id)?.group;
  if (group === 'finds') {
    const pieces = word ? [word.toUpperCase()] : litPieces(letters, tiles);
    // State codes can overlap, like MI and IN in MIN, which the lit tiles show better than a sentence.
    if (id === 'road-trip' && pieces.some((piece) => piece.length > 2)) return undefined;
    // An old roll can hold a term that has been blocked since.
    if (!pieces.every(canName)) return undefined;
    return { before: 'You found', word: pieces.join(' and '), after: '.' };
  }
  const wording = group === 'languages' ? youFound : WORD_NOTES[id];
  if (!wording || !word) return undefined;
  const [before, after] = wording(word, letters);
  return { before, word: word.toUpperCase(), after };
}

/**
 * Lights the whole roll when the badge's own tiles would leave a blocked term standing alone: lit, dimmed,
 * or as lit letters with a gap between them, which a screen reader reads in a row.
 */
function tilesToLight({ tiles }: EarnedBadge, letters: string): number[] {
  const all = [...letters].map((_, i) => i);
  const dimmed = all.filter((i) => !tiles.includes(i));
  const inARow = tiles.map((i) => letters[i]).join('');
  const shown = [...litPieces(letters, tiles), ...litPieces(letters, dimmed), inARow];
  return shown.some(containsBlocked) ? all : tiles;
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
            {note.before} <strong lang={info?.language}>{note.word}</strong>
            {note.after}
          </p>
        )}
        <TileRow letters={letters} size="mini" tier={tier} lit={tilesToLight(badge, letters)} values={letterValues(badge.id, letters)} />
      </div>
    </article>
  );
}
