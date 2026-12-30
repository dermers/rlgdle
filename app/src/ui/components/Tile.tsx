import type { CSSProperties } from 'react';
import type { Tier } from '../../game';

interface TileProps {
  children?: string;
  tier?: Tier;
  /** 'down' shows the colored back. */
  face?: 'up' | 'down';
  /** 'next' is the spinning tile about to lock. */
  state?: 'spinning' | 'next' | 'locked' | 'lit' | 'dim';
  /** Part of the hidden word being shown off during the reveal. */
  inWord?: boolean;
  index?: number;
}

/** One letter tile: an ivory face on a colored back. Decorative, so name it where it is used. */
export function Tile({ children, tier, face = 'up', state, inWord, index = 0 }: TileProps) {
  return (
    <span
      className="tile"
      data-tier={tier}
      data-face={face}
      data-state={state}
      data-word={inWord || undefined}
      style={{ '--i': index } as CSSProperties}
      aria-hidden="true"
    >
      <span className="tile-glyph">{children}</span>
    </span>
  );
}

interface TileRowProps {
  letters: string;
  size: 'hero' | 'medium' | 'mini';
  tier?: Tier;
  /** Positions to light up; the rest are dimmed. */
  lit?: readonly number[];
  /** What each letter is worth, written under its tile, with the total at the end. */
  values?: readonly number[];
}

/** Finished letters. Read out one letter at a time. */
export function TileRow({ letters, size, tier, lit, values }: TileRowProps) {
  const spelled = [...letters].join(' ');
  const total = values?.reduce((sum, value) => sum + value, 0);
  let label = spelled;
  if (values) label = `${values.map((value, i) => `${letters[i]} ${value}`).join(', ')}. Total ${total}`;
  else if (lit) label = `Uses ${lit.map((i) => letters[i]).join(', ')}`;
  return (
    <span className={`tile-row tile-row-${size}`} role="img" aria-label={label}>
      {[...letters].map((letter, i) => {
        const tile = (
          <Tile key={i} index={i} tier={tier} state={lit ? (lit.includes(i) ? 'lit' : 'dim') : undefined}>
            {letter}
          </Tile>
        );
        if (!values) return tile;
        return (
          <span key={i} className="tile-worth">
            {tile}
            {values[i]}
          </span>
        );
      })}
      {values && <span className="tile-total">= {total}</span>}
    </span>
  );
}
