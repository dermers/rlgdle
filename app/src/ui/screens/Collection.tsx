import { useMemo, useState } from 'react';
import { BADGES, type BadgeInfo } from '../../game';
import { badgesFound, collection, type DayKey, type Save } from '../../play';
import { GroupNav } from '../components/GroupNav';
import { Progress } from '../components/Progress';
import { Segmented } from '../components/Segmented';
import { Tile } from '../components/Tile';
import { formatDay, formatNumber, formatOdds } from '../format';
import { GROUPS } from '../groups';
import { TIER_NAMES } from '../tiers';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'found', label: 'Found' },
  { value: 'missing', label: 'To find' },
] as const;
type Filter = (typeof FILTERS)[number]['value'];

type Found = { count: number; firstDay: DayKey } | undefined;

export function Collection({ save }: { save: Save }) {
  const [filter, setFilter] = useState<Filter>('all');
  const earned = useMemo(() => collection(save), [save]);
  const total = badgesFound(save);
  const groups = useMemo(
    () =>
      GROUPS.map((group) => {
        const badges = BADGES.filter((badge) => badge.group === group.id);
        const found = badges.filter(({ id }) => earned.has(id)).length;
        return { ...group, badges, found, total: badges.length };
      }).filter(({ badges }) => badges.length > 0),
    [earned],
  );

  const toFind = useMemo(
    () => BADGES.filter(({ id }) => !earned.has(id)).toSorted((a, b) => b.probability - a.probability),
    [earned],
  );

  return (
    <div className="collection">
      <header className="page-head">
        <h1 tabIndex={-1}>Collection</h1>
        <p className="collection-total">
          <strong>{total}</strong> of {BADGES.length} badges found
        </p>
        <Progress label="All badges" value={total} max={BADGES.length} />
        <Segmented legend="Show" hideLegend options={FILTERS} value={filter} onChange={setFilter} />
      </header>

      {filter === 'missing' ? (
        <ToFind badges={toFind} />
      ) : (
        <>
          <GroupNav groups={groups} />
          {groups.map((group) => (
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
              <Shelf
                badges={filter === 'all' ? group.badges : group.badges.filter(({ id }) => earned.has(id))}
                earned={earned}
              />
            </section>
          ))}
        </>
      )}
    </div>
  );
}

/** Everything still missing, likeliest first, so the next few to turn up are at the top. */
function ToFind({ badges }: { badges: readonly BadgeInfo[] }) {
  if (badges.length === 0) return <p className="empty">You’ve found them all.</p>;
  return (
    <section className="group">
      <header>
        <h2>Within reach</h2>
        <p>Likeliest first</p>
      </header>
      <Shelf badges={badges} />
    </section>
  );
}

function Shelf({ badges, earned }: { badges: readonly BadgeInfo[]; earned?: Map<string, NonNullable<Found>> }) {
  if (badges.length === 0) return <p>None yet.</p>;
  return (
    <ul role="list">
      {badges.map((badge) => (
        <li key={badge.id}>
          <CollectionBadge badge={badge} found={earned?.get(badge.id)} />
        </li>
      ))}
    </ul>
  );
}

function CollectionBadge({ badge, found }: { badge: BadgeInfo; found: Found }) {
  const odds = formatOdds(badge.probability);
  return (
    <article className="shelf-badge" data-tier={badge.tier} data-earned={found !== undefined}>
      <Tile tier={badge.tier}>{badge.group === 'letters' ? badge.name.charAt(0) : badge.emoji}</Tile>
      <div>
        <h3>{badge.name}</h3>
        <p className="shelf-odds">
          <strong>{TIER_NAMES[badge.tier]}</strong> {odds} {odds.startsWith('1 in') ? 'rolls' : 'of rolls'}
        </p>
        <p className="shelf-rule">{badge.rule}</p>
        {found ? (
          <p className="shelf-found">
            {found.count === 1 ? 'Found once, on' : `Found ${formatNumber(found.count)} times, first on`}{' '}
            {formatDay(found.firstDay)}
          </p>
        ) : (
          <p className="visually-hidden">Not found yet</p>
        )}
      </div>
    </article>
  );
}
