import { badgeById, type EarnedBadge } from '../../game';
import { formatNumber, nameFromId } from '../format';

/** The one-per-letter badges, gathered on a single card. */
export function LettersCard({ badges, fresh }: { badges: EarnedBadge[]; fresh: ReadonlySet<string> }) {
  return (
    <article className="badge letters-card" data-tier="common">
      <h3>Your letters</h3>
      <p className="badge-rule">One badge for each different letter.</p>
      <ul role="list">
        {badges.map(({ id, ep }) => {
          const info = badgeById(id);
          return (
            <li key={id}>
              <span aria-hidden="true">{info?.emoji ?? '🏷️'}</span>
              <span className="letters-name">
                {info?.name ?? nameFromId(id)}
                {fresh.has(id) && <span className="new-chip">New</span>}
              </span>
              <span className="badge-ep">+{formatNumber(ep)} EP</span>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
