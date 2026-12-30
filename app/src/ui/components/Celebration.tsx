import { useEffect, useState, type CSSProperties } from 'react';
import { secureRandom } from '../../game';

const PIECES = 30;
const LASTS_MS = 2600;

/** Blank tiles thrown from behind the roll. Purely decorative, and only drawn when motion is welcome. */
export function Celebration() {
  const [over, setOver] = useState(false);
  const [pieces] = useState(() =>
    Array.from({ length: PIECES }, (_, i) => ({
      '--x': `${(i / (PIECES - 1) - 0.5) * 2 * (18 + secureRandom(26))}rem`,
      '--rise': `${-(5 + secureRandom(13))}rem`,
      '--turn': `${secureRandom(900) - 450}deg`,
      '--delay': `${secureRandom(260)}ms`,
      '--scale': `${0.6 + secureRandom(8) / 10}`,
    })),
  );

  useEffect(() => {
    const timer = setTimeout(() => setOver(true), LASTS_MS);
    return () => clearTimeout(timer);
  }, []);

  if (over) return null;
  return (
    <span className="celebration" aria-hidden="true">
      {pieces.map((style, i) => (
        <i key={i} style={style as CSSProperties} />
      ))}
    </span>
  );
}
