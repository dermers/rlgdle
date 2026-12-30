import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { EarnedBadge } from '../../game';
import { isNewBadge, lifetimeEp, poemText, type RollRecord } from '../../play';
import { formatNumber, plural } from '../format';
import { useReveal } from '../reveal/useReveal';
import type { Game } from '../state/useGame';
import { isBigTier, percentileText } from '../tiers';
import { BadgeCard } from './BadgeCard';
import { Celebration } from './Celebration';
import { Countdown } from './Countdown';
import { CountUp } from './CountUp';
import { GenerateButton } from './GenerateButton';
import { Icon } from './Icon';
import { PoemEditor } from './PoemEditor';
import { ShareButton } from './ShareButton';
import { Tile, TileRow } from './Tile';
import { TierChip } from './TierChip';

interface RollViewProps {
  game: Game;
  record: RollRecord;
  /** The day has moved on while this roll was on screen. */
  expired: boolean;
  notify: (message: string) => void;
}

/** A roll, either while it is being revealed or once it is finished. The layout is the same for both. */
export function RollView({ game, record, expired, notify }: RollViewProps) {
  const playing = game.phase === 'revealing';
  const [played] = useState(playing);
  const reveal = useReveal(record, playing, game.finishReveal);
  const landed = record.badges.slice(record.badges.length - reveal.badges);
  // A roll that is itself a word closes up once its badges are in.
  const joined = landed.length === record.badges.length && record.words.includes(record.letters.toLowerCase());
  const finished = !playing;
  const lifetime = lifetimeEp(game.save);
  const heading = useRef<HTMLHeadingElement>(null);

  // Generate and Skip disappear when pressed, so put focus somewhere sensible.
  useEffect(() => {
    if (played) heading.current?.focus({ preventScroll: true });
  }, [played, playing]);

  useEffect(() => {
    if (!expired) return;
    notify('A new roll is ready');
    // The poem editor may have just closed, leaving focus nowhere.
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, [expired, notify]);

  return (
    <div className="roll" data-tier={finished ? record.tier : undefined} data-played={played} data-joined={joined}>
      <h1 ref={heading} tabIndex={-1} className="visually-hidden">
        {playing ? 'Rolling your letters' : expired ? 'Your last roll' : "Today's roll"}
      </h1>

      <div className="roll-hero" aria-hidden={playing || undefined}>
        {finished && played && (joined || isBigTier(record.tier)) && <Celebration />}
        {playing ? (
          <span className="tile-row tile-row-hero">
            {reveal.letters.map((letter, i) => (
              <Tile key={i} index={i} state={i < reveal.locked ? 'locked' : i === reveal.locked ? 'next' : 'spinning'}>
                {letter}
              </Tile>
            ))}
          </span>
        ) : (
          <TileRow letters={record.letters} size="hero" tier={record.tier} />
        )}
        <p className="verdict">
          {finished && (
            <>
              <TierChip tier={record.tier} />
              <span>{percentileText(record.percentile)}</span>
            </>
          )}
        </p>
        <p className="total" style={{ '--digits': formatNumber(record.ep).length } as CSSProperties}>
          <CountUp value={landed.reduce((sum, badge) => sum + badge.ep, 0)} /> <small>EP</small>
        </p>
      </div>

      {finished && (
        <div className="roll-after">
          <div>
            <p className="lifetime">
              Lifetime EP: <CountUp value={lifetime} from={played ? lifetime - record.ep : lifetime} />
            </p>
            <RollActions game={game} record={record} expired={expired} notify={notify} />
          </div>
        </div>
      )}

      <BadgeBreakdown game={game} record={record} landed={landed} playing={playing} />

      {playing && (
        <button type="button" className="button skip" onClick={game.finishReveal}>
          Skip
        </button>
      )}
    </div>
  );
}

function RollActions({ game, record, expired, notify }: RollViewProps) {
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState<string[]>();
  const editable = !expired && game.clock !== undefined;

  const save = async (poem: string[]) => {
    await game.savePoem(record, poem);
    setDraft(undefined);
    setWriting(false);
    notify(poem.length > 0 ? 'Poem saved' : 'Poem removed');
  };
  const refresh = useCallback(() => void game.refresh(), [game.refresh]);

  return (
    <>
      {record.poem.length > 0 && <blockquote className="poem">{poemText(record.poem)}</blockquote>}
      <div className="actions">
        <ShareButton record={record} notify={notify} />
        {editable && (
          <button type="button" className="button" onClick={() => setWriting(true)}>
            <Icon name="poem" />
            {record.poem.length > 0 ? 'Edit your poem' : 'Write a poem'}
          </button>
        )}
      </div>
      {expired ? (
        <div className="new-day">
          <p>It’s a new day. Your next roll is ready.</p>
          <GenerateButton game={game} />
        </div>
      ) : game.clock ? (
        <Countdown clock={game.clock} onZero={refresh} />
      ) : (
        <p className="countdown">
          Can’t check for a new roll right now.{' '}
          <button type="button" className="link" onClick={refresh}>
            Check again
          </button>
        </p>
      )}
      {editable && writing && (
        <PoemEditor
          record={record}
          poem={draft ?? record.poem}
          onChange={setDraft}
          onSave={save}
          onClose={() => setWriting(false)}
        />
      )}
    </>
  );
}

interface BreakdownProps {
  game: Game;
  record: RollRecord;
  landed: EarnedBadge[];
  playing: boolean;
}

function BadgeBreakdown({ game, record, landed, playing }: BreakdownProps) {
  const fresh = useMemo(
    () => new Set(record.badges.filter(({ id }) => isNewBadge(game.save, record, id)).map(({ id }) => id)),
    [game.save, record],
  );
  if (landed.length === 0) return null;
  return (
    <section className="breakdown" aria-hidden={playing || undefined}>
      <h2>Badge breakdown</h2>
      <p className="breakdown-count">
        {playing ? '\u00a0' : `${plural(record.badges.length, 'badge')}${fresh.size > 0 ? `, ${fresh.size} new` : ''}`}
      </p>
      <ul role="list">
        {landed.map((badge, i) => (
          <li key={badge.id} style={{ '--i': i } as CSSProperties}>
            <div>
              <BadgeCard badge={badge} letters={record.letters} isNew={fresh.has(badge.id)} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
