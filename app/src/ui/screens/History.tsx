import { badgeById } from '../../game';
import { lifetimeEp, poemText, type RollRecord, type Save } from '../../play';
import { TierChip } from '../components/TierChip';
import { TileRow } from '../components/Tile';
import { formatDay, formatNumber, nameFromId, plural } from '../format';
import { hrefFor } from '../router';
import { badgeTier, percentileText } from '../tiers';

export function History({ save }: { save: Save }) {
  return (
    <div className="history">
      <header className="page-head">
        <h1 tabIndex={-1}>History</h1>
        {save.rolls.length > 0 && (
          <p>
            {plural(save.rolls.length, 'roll')}, {formatNumber(lifetimeEp(save))} EP in all
          </p>
        )}
      </header>
      {save.rolls.length === 0 ? (
        <p className="empty">
          No rolls yet. <a href={hrefFor('today')}>Make your first one</a>
        </p>
      ) : (
        <ol role="list" reversed>
          {save.rolls.toReversed().map((record) => (
            <li key={record.day}>
              <PastRoll record={record} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function PastRoll({ record }: { record: RollRecord }) {
  return (
    <article className="past" data-tier={record.tier}>
      <h2>
        <time dateTime={record.day}>{formatDay(record.day)}</time>
      </h2>
      <TileRow letters={record.letters} size="medium" tier={record.tier} />
      <p className="past-verdict">
        <TierChip tier={record.tier} />
        <span>{percentileText(record.percentile)}</span>
      </p>
      <p className="past-ep">{formatNumber(record.ep)} EP</p>
      {record.poem.length > 0 && <blockquote className="poem">{poemText(record.poem)}</blockquote>}
      <details>
        <summary>{plural(record.badges.length, 'badge')}</summary>
        <ul role="list">
          {record.badges.map((badge) => {
            const info = badgeById(badge.id);
            return (
              <li key={badge.id} data-tier={badgeTier(badge)}>
                <span aria-hidden="true">{info?.emoji ?? '🏷️'}</span> {info?.name ?? nameFromId(badge.id)}{' '}
                <span className="past-badge-ep">{formatNumber(badge.ep)} EP</span>
              </li>
            );
          })}
        </ul>
      </details>
    </article>
  );
}
