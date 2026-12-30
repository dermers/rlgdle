import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BADGES, scoreRoll, type ScoredRoll } from '../../game';
import { badgesFound, bestRoll, topBadges, type DayKey, type RollRecord, type Save } from '../../play';
import { GenerateButton } from '../components/GenerateButton';
import { Progress } from '../components/Progress';
import { RollView } from '../components/RollView';
import { TierChip } from '../components/TierChip';
import { Tile, TileRow } from '../components/Tile';
import { exampleFor } from '../exampleRolls';
import { formatNumber } from '../format';
import { hrefFor } from '../router';
import type { Game } from '../state/useGame';

export function Today({ game, notify }: { game: Game; notify: (message: string) => void }) {
  // Keep a finished roll on screen if midnight passes while it is being read.
  const [held, setHeld] = useState<RollRecord>();
  useEffect(() => {
    if (game.record) setHeld(game.record);
    else if (game.phase === 'rolling') setHeld(undefined);
  }, [game.record, game.phase]);

  // The page also checks by itself, quietly. A player who asks deserves an answer.
  const { refresh, clock } = game;
  const dayUnknown = clock === undefined;
  const checkAgain = useCallback(async () => {
    const known = await refresh();
    if (!known && dayUnknown) notify('Still can’t check for a new roll');
    return known;
  }, [refresh, dayUnknown, notify]);

  // The save can also go missing on the same day, and that isn't a new day.
  const expired = game.phase === 'ready' && held && clock && clock.day > held.day ? held : undefined;
  const record = game.record ?? expired;
  if (record) {
    return (
      <RollView
        key={record.day}
        game={{ ...game, refresh: checkAgain }}
        record={record}
        expired={!game.record}
        notify={notify}
      />
    );
  }
  return <BeforeRolling game={game} />;
}

function BeforeRolling({ game }: { game: Game }) {
  const loading = game.phase === 'loading';
  return (
    <>
      <div className="before" data-phase={game.phase}>
        <span className="tile-row tile-row-hero" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Tile key={i} index={i} face="down">
              ?
            </Tile>
          ))}
        </span>
        <h1 className="pitch">{loading ? 'Finding today’s roll' : 'Five letters. One roll a day.'}</h1>
        {!loading && (
          <>
            <GenerateButton game={game} />
            {game.recovered && <p className="notice">We couldn’t read your past rolls, so you’re starting fresh.</p>}
          </>
        )}
      </div>
      {!loading && (
        <div className="before-more">
          {game.save.rolls.length > 0 ? <SoFar save={game.save} /> : <Example day={game.clock?.day} />}
        </div>
      )}
    </>
  );
}

/** For a returning player: how they have done, and how much there is left to find. */
function SoFar({ save }: { save: Save }) {
  const best = bestRoll(save)!;
  const last = save.rolls.at(-1)!;
  const found = badgesFound(save);
  return (
    <>
      <RollCard title="Your best roll so far" roll={best} />
      {last !== best && <RollCard title="Your last roll" roll={last} />}
      <div className="found-so-far">
        <a href={hrefFor('collection')}>
          {found} of {BADGES.length} badges found
        </a>
        <Progress label="Badges found" value={found} max={BADGES.length} />
      </div>
    </>
  );
}

function Example({ day }: { day: DayKey | undefined }) {
  const roll = useMemo(() => scoreRoll(exampleFor(day)), [day]);
  const ordinary = roll.tier === 'common' || roll.tier === 'uncommon';
  return (
    <>
      <RollCard title="An example roll" roll={roll}>
        <p className="badge-names">
          {topBadges(roll).map(({ info }, i, { length }) => (
            <span key={info.id}>
              {info.name}
              {i < length - 1 && ', '}
            </span>
          ))}
        </p>
        <p className="hint">{ordinary ? 'Most days look more like this.' : 'Yours could be anything.'}</p>
      </RollCard>
      <a href={hrefFor('about')}>How to play</a>
    </>
  );
}

function RollCard({ title, roll, children }: { title: string; roll: ScoredRoll; children?: ReactNode }) {
  return (
    <section className="best" data-tier={roll.tier}>
      <h2>{title}</h2>
      <TileRow letters={roll.letters} size="medium" tier={roll.tier} />
      <p>
        <TierChip tier={roll.tier} /> <strong>{formatNumber(roll.ep)} EP</strong>
      </p>
      {children}
    </section>
  );
}
