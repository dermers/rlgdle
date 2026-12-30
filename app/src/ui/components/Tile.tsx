import type { CSSProperties } from 'react';
import type { Tier } from '../../game';

interface TileProps {
  children?: string;
  tier?: Tier;
  /** 'down' shows the colored back. */
  face?: 'up' | 'down';
  /** 'next' is the spinning tile about to lock. */
  state?: 'spinning' | 'next' | 'locked' | 'lit' | 'dim';
  index?: number;
}

/** One letter tile: an ivory face on a colored back. Decorative, so name it where it is used. */
export function Tile({ children, tier, face = 'up', state, index = 0 }: TileProps) {
  return (
    <span
      className="tile"
      data-tier={tier}
      data-face={face}
      data-state={state}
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
}

/** Finished letters. Read out one letter at a time. */
export function TileRow({ letters, size, tier, lit }: TileRowProps) {
  const spelled = [...letters].join(' ');
  const label = lit ? `Uses ${lit.map((i) => letters[i]).join(', ')}` : spelled;
  return (
    <span className={`tile-row tile-row-${size}`} role="img" aria-label={label}>
      {[...letters].map((letter, i) => (
        <Tile key={i} index={i} tier={tier} state={lit ? (lit.includes(i) ? 'lit' : 'dim') : undefined}>
          {letter}
        </Tile>
      ))}
    </span>
  );
}
