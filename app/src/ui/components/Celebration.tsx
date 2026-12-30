import { useEffect, useState, type CSSProperties } from 'react';
import { secureRandom, type Tier } from '../../game';

/** When each wave starts after the finish, in milliseconds, and how many pieces it throws. */
const WAVES: Partial<Record<Tier, readonly { at: number; pieces: number }[]>> = {
  epic: [{ at: 0, pieces: 14 }],
  legendary: [{ at: 0, pieces: 30 }],
  mythic: [
    { at: 500, pieces: 30 },
    { at: 1300, pieces: 30 },
  ],
};
const LASTS_MS = 3600;

/** Blank tiles thrown from behind the roll. Purely decorative, and only drawn when motion is welcome. */
export function Celebration({ tier }: { tier: Tier }) {
  const [over, setOver] = useState(false);
  const [pieces] = useState(() =>
    (WAVES[tier] ?? []).flatMap(({ at, pieces: count }) =>
      Array.from({ length: count }, (_, i) => ({
        '--x': `${(i / (count - 1) - 0.5) * 2 * (18 + secureRandom(26))}rem`,
        '--rise': `${-(5 + secureRandom(13))}rem`,
        '--turn': `${secureRandom(900) - 450}deg`,
        '--delay': `${at + secureRandom(200)}ms`,
        '--scale': `${0.6 + secureRandom(8) / 10}`,
      })),
    ),
  );

  useEffect(() => {
    const timer = setTimeout(() => setOver(true), LASTS_MS);
    return () => clearTimeout(timer);
  }, []);

  if (over || pieces.length === 0) return null;
  return (
    <span className="celebration" aria-hidden="true">
      {pieces.map((style, i) => (
        <i key={i} style={style as CSSProperties} />
      ))}
    </span>
  );
}
