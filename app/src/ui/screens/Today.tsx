import { useEffect, useState } from 'react';
import { bestRoll, type RollRecord } from '../../play';
import { GenerateButton } from '../components/GenerateButton';
import { RollView } from '../components/RollView';
import { TierChip } from '../components/TierChip';
import { Tile, TileRow } from '../components/Tile';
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

  const record = game.record ?? (game.phase === 'ready' ? held : undefined);
  if (record) {
    return <RollView key={record.day} game={game} record={record} expired={!game.record} notify={notify} />;
  }
  return <BeforeRolling game={game} />;
}

function BeforeRolling({ game }: { game: Game }) {
  const loading = game.phase === 'loading';
  const best = bestRoll(game.save);
  return (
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
          {game.recovered && (
            <p className="notice">Your past rolls couldn’t be read, so your collection is starting fresh.</p>
          )}
          {best ? <BestRoll record={best} /> : <a href={hrefFor('about')}>How to play</a>}
        </>
      )}
    </div>
  );
}

function BestRoll({ record }: { record: RollRecord }) {
  return (
    <section className="best" data-tier={record.tier}>
      <h2>Your best roll so far</h2>
      <TileRow letters={record.letters} size="medium" tier={record.tier} />
      <p>
        <TierChip tier={record.tier} /> <strong>{formatNumber(record.ep)} EP</strong>
      </p>
    </section>
  );
}
