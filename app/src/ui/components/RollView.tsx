import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { badgeById, BADGES, type EarnedBadge } from '../../game';
import { badgesFound, isNewBadge, lifetimeEp, nearestWord, type NearestWord, poemText, type RollRecord, type Save } from '../../play';
import { handOffFocus } from '../focus';
import { formatDay, formatNumber, plural } from '../format';
import { bestLine, collectionLine, scrapLine, splitBadges, teaserWords, wordMoment } from '../result';
import { shareReadyAfter } from '../reveal/timeline';
import { useReveal } from '../reveal/useReveal';
import { hrefFor } from '../router';
import type { Game } from '../state/useGame';
import { percentileText } from '../tiers';
import { BadgeCard } from './BadgeCard';
import { Celebration } from './Celebration';
import { Countdown } from './Countdown';
import { CountUp } from './CountUp';
import { RollButton } from './RollButton';
import { Icon } from './Icon';
import { LettersCard } from './LettersCard';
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

/** Marks a word from another language, so that a screen reader can say it. */
function Headline({ screen, foreign }: NearestWord) {
  if (!foreign) return screen;
  const [before, after] = screen.split(foreign.word);
  return (
    <>
      {before}
      <span lang={foreign.language}>{foreign.word}</span>
      {after}
    </>
  );
}

/** A roll, either while it is being revealed or once it is finished. The layout is the same for both. */
export function RollView({ game, record, expired, notify }: RollViewProps) {
  const playing = game.phase === 'revealing';
  const [played] = useState(playing);
  const reveal = useReveal(record, playing, game.finishReveal);
  const { letters, patterns } = useMemo(() => splitBadges(record), [record]);
  const word = useMemo(() => wordMoment(record), [record]);
  const fresh = useMemo(
    () => new Set(record.badges.filter(({ id }) => isNewBadge(game.save, record, id)).map(({ id }) => id)),
    [game.save, record],
  );
  const paid = letters.filter(({ tiles }) => tiles[0]! < reveal.paid);
  const landed = patterns.slice(patterns.length - reveal.patterns);
  // A roll that is itself a word closes up when the word is shown off.
  const joined = word.length === record.letters.length && reveal.word !== 'waiting';
  const verified = !expired && game.clock !== undefined;
  const heading = useRef<HTMLHeadingElement>(null);
  const [writing, setWriting] = useState(false);

  // A second roll can start from further down the page.
  useEffect(() => {
    if (played) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [played]);

  useEffect(() => {
    if (!expired) return;
    notify(writing ? 'It’s a new day, so this poem can’t be changed.' : 'A new roll is ready');
    // The poem editor may have just closed, leaving focus nowhere.
    if (document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
  }, [expired, writing, notify]);

  return (
    <div className="roll" data-tier={playing ? undefined : record.tier} data-played={played} data-joined={joined}>
      {/* The wrapper stays hidden even when the heading has focus, so nothing jumps for keyboard players. */}
      <div className="visually-hidden">
        <h1 ref={heading} tabIndex={-1} data-takes-focus>
          {playing ? 'Rolling your letters' : verified ? 'Today’s roll' : 'Your last roll'}
        </h1>
      </div>

      <div className="roll-hero" aria-hidden={playing || undefined}>
        {played && !playing && <Celebration tier={record.tier} />}
        {playing ? (
          <span className="tile-row tile-row-hero">
            {reveal.letters.map((letter, i) => (
              <Tile
                key={i}
                index={i}
                state={i < reveal.locked ? 'locked' : i === reveal.locked ? 'next' : 'spinning'}
                inWord={reveal.word === 'now' && word.includes(i)}
              >
                {letter}
              </Tile>
            ))}
          </span>
        ) : (
          <TileRow letters={record.letters} size="hero" tier={record.tier} />
        )}
        <div className="verdict">
          {playing ? (
            <LetterFloats badges={paid} />
          ) : (
            <p>
              <TierChip tier={record.tier} />
              <span>{percentileText(record.percentile)}</span>
            </p>
          )}
        </div>
        <p className="total" style={{ '--digits': formatNumber(record.ep).length } as CSSProperties}>
          <CountUp value={[...paid, ...landed].reduce((sum, badge) => sum + badge.ep, 0)} /> <small>EP</small>
        </p>
        <div className="nearest reserved">
          <p>
            <Headline {...nearestWord(record)} />
          </p>
          {record.tier === 'scrap' && <p>{scrapLine(record.day)}</p>}
        </div>
      </div>

      <div className="roll-after">
        <RollActions
          game={game}
          record={record}
          editable={verified}
          playing={playing}
          played={played}
          writing={writing}
          setWriting={setWriting}
          notify={notify}
        />
        <div className="reserved" inert={playing} aria-hidden={playing || undefined}>
          <RollProgress save={game.save} record={record} fresh={fresh.size} />
          <NextRoll game={game} record={record} expired={expired} playing={playing} />
        </div>
      </div>

      {reveal.lettersCard && (
        <section className="breakdown" aria-hidden={playing || undefined}>
          <header>
            <h2>Badge breakdown</h2>
            {!playing && (
              <p className="breakdown-count">
                {plural(record.badges.length, 'badge')}
                {fresh.size > 0 && `, ${fresh.size} new`}
              </p>
            )}
          </header>
          <ul role="list">
            {landed.map((badge, i) => (
              <li key={badge.id} style={{ '--i': i } as CSSProperties}>
                <div>
                  <BadgeCard badge={badge} letters={record.letters} isNew={fresh.has(badge.id)} />
                </div>
              </li>
            ))}
            <li key="your-letters">
              <div>
                <LettersCard badges={letters} fresh={fresh} />
              </div>
            </li>
          </ul>
        </section>
      )}
    </div>
  );
}

/** Each letter's badge shows under its tile for a moment. A repeated letter has none. */
function LetterFloats({ badges }: { badges: EarnedBadge[] }) {
  return (
    <span className="floats">
      {badges.map(({ id, ep, tiles }) => {
        const info = badgeById(id);
        return (
          <span key={id} className="float" style={{ '--i': tiles[0] } as CSSProperties}>
            <span>
              {info?.emoji} {info?.name}
            </span>
            <strong>+{formatNumber(ep)}</strong>
          </span>
        );
      })}
    </span>
  );
}

interface RollActionsProps {
  game: Game;
  record: RollRecord;
  /** The poem can still be changed. */
  editable: boolean;
  playing: boolean;
  played: boolean;
  /** The poem editor is open. */
  writing: boolean;
  setWriting: (writing: boolean) => void;
  notify: (message: string) => void;
}

/** Share and the poem. Their space is kept during the reveal, and Skip sits in it until they appear. */
function RollActions({ game, record, editable, playing, played, writing, setWriting, notify }: RollActionsProps) {
  const [draft, setDraft] = useState<string[]>();
  const [ready, setReady] = useState(!played);
  const actions = useRef<HTMLDivElement>(null);
  const justSaved = useRef(false);
  const hasPoem = record.poem.length > 0;

  useEffect(() => {
    if (playing || ready) return;
    const timer = setTimeout(() => setReady(true), shareReadyAfter(record.tier));
    return () => clearTimeout(timer);
  }, [playing, ready, record.tier]);

  // Saving changes which button comes first, so move focus there once the editor has closed.
  useEffect(() => {
    if (writing || !justSaved.current) return;
    justSaved.current = false;
    actions.current?.querySelector('button')?.focus();
  }, [writing]);

  const save = async (poem: string[]) => {
    await game.savePoem(record, poem);
    justSaved.current = true;
    setDraft(undefined);
    setWriting(false);
    notify(poem.length > 0 ? 'Poem saved' : 'Poem removed');
  };

  const share = <ShareButton key="share" record={record} main={hasPoem || !editable} notify={notify} />;
  const write = editable && (
    <button key="write" type="button" className={`button ${hasPoem ? '' : 'button-main'}`} onClick={() => setWriting(true)}>
      <Icon name="poem" />
      {hasPoem ? 'Edit your poem' : 'Write a poem'}
    </button>
  );

  return (
    <div className="action-area">
      <div className="reserved" inert={!ready} aria-hidden={playing || undefined}>
        {hasPoem && <blockquote className="poem">{poemText(record.poem)}</blockquote>}
        <div ref={actions} className="actions">
          {hasPoem ? [share, write] : [write, share]}
        </div>
        {editable && !hasPoem && <p className="teaser">Today’s words: {teaserWords(record).join(', ')}</p>}
      </div>
      {playing && (
        <button ref={handOffFocus} type="button" className="button skip" onClick={game.finishReveal}>
          Skip
        </button>
      )}
      {played && !playing && !ready && (
        <span className="button skip skip-leaving" aria-hidden="true">
          Skip
        </span>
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
    </div>
  );
}

function RollProgress({ save, record, fresh }: { save: Save; record: RollRecord; fresh: number }) {
  const best = bestLine(save, record);
  return (
    <div className="progress-lines">
      {best && <p>{best}</p>}
      <p>
        <a href={hrefFor('collection')}>{collectionLine({ fresh, found: badgesFound(save), total: BADGES.length })}</a>
      </p>
      <p className="lifetime">
        Lifetime EP: {formatNumber(lifetimeEp(save))}
      </p>
    </div>
  );
}

function NextRoll({ game, record, expired, playing }: { game: Game; record: RollRecord; expired: boolean; playing: boolean }) {
  const refresh = useCallback(() => void game.refresh(), [game.refresh]);
  // Only keeps the space. The countdown starts when it can be seen.
  if (playing) return <p className="countdown">{'\u00a0'}</p>;
  if (expired) {
    return (
      <div className="new-day">
        <p>It’s a new day. Your next roll is ready.</p>
        <RollButton game={game} />
      </div>
    );
  }
  if (game.clock) return <Countdown clock={game.clock} onZero={refresh} />;
  return (
    <p className="countdown">
      This roll is from {formatDay(record.day)}. Can’t check for a new roll. Check your connection.{' '}
      <button type="button" className="link" onClick={refresh}>
        Check again
      </button>
    </p>
  );
}
