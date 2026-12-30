import { useMemo, useState } from 'react';
import { BADGES, type BadgeInfo } from '../../game';
import { collection, type DayKey, type Save } from '../../play';
import { GroupNav } from '../components/GroupNav';
import { Segmented } from '../components/Segmented';
import { Tile } from '../components/Tile';
import { formatDay, formatNumber, formatOdds } from '../format';
import { GROUPS } from '../groups';
import { TIER_NAMES } from '../tiers';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'earned', label: 'Earned' },
  { value: 'missing', label: 'To find' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

type Found = { count: number; firstDay: DayKey } | undefined;

export function Collection({ save }: { save: Save }) {
  const [filter, setFilter] = useState<Filter>('all');
  const earned = useMemo(() => collection(save), [save]);
  const total = BADGES.filter(({ id }) => earned.has(id)).length;
  const groups = useMemo(
    () =>
      GROUPS.map((group) => {
        const badges = BADGES.filter((badge) => badge.group === group.id);
        const found = badges.filter(({ id }) => earned.has(id)).length;
        return { ...group, badges, found, total: badges.length };
      }).filter(({ badges }) => badges.length > 0),
    [earned],
  );

  return (
    <div className="collection">
      <header className="page-head">
        <h1 tabIndex={-1}>Collection</h1>
        <p className="collection-total">
          <strong>{total}</strong> of {BADGES.length} badges
        </p>
        <Progress label="All badges" value={total} max={BADGES.length} />
        <Segmented legend="Show" hideLegend options={FILTERS} value={filter} onChange={setFilter} />
      </header>

      <GroupNav groups={groups} />

      {groups.map((group) => {
        const shown = group.badges.filter(({ id }) => filter === 'all' || earned.has(id) === (filter === 'earned'));
        return (
          <section key={group.id} className="group" data-group={group.id}>
            <header>
              <h2 id={`group-${group.id}`} tabIndex={-1}>
                {group.name}
              </h2>
              <p>
                {group.found} of {group.total}
              </p>
              {group.id === 'jackpots' && <p className="jackpot-line">Most players will never see one of these.</p>}
              <Progress label={group.name} value={group.found} max={group.total} />
            </header>
            {shown.length > 0 ? (
              <ul role="list">
                {shown.map((badge) => (
                  <li key={badge.id}>
                    <CollectionBadge badge={badge} found={earned.get(badge.id)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p>{filter === 'earned' ? 'None yet.' : 'You’ve found them all.'}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}

function CollectionBadge({ badge, found }: { badge: BadgeInfo; found: Found }) {
  return (
    <article className="shelf-badge" data-tier={badge.tier} data-earned={found !== undefined}>
      <Tile tier={badge.tier}>{badge.group === 'letters' ? badge.name.charAt(0) : badge.emoji}</Tile>
      <div>
        <h3>{badge.name}</h3>
        <p className="shelf-odds">
          <strong>{TIER_NAMES[badge.tier]}</strong> {formatOdds(badge.probability)}
        </p>
        <p className="shelf-rule">{badge.rule}</p>
        {found ? (
          <p className="shelf-found">
            {found.count === 1 ? 'Earned once, on' : `Earned ${formatNumber(found.count)} times, first on`}{' '}
            {formatDay(found.firstDay)}
          </p>
        ) : (
          <p className="visually-hidden">Not earned yet</p>
        )}
      </div>
    </article>
  );
}

function Progress({ label, value, max }: { label: string; value: number; max: number }) {
  return <progress aria-label={label} value={value} max={max} />;
}
