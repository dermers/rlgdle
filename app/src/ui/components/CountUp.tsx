import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '../format';
import { REDUCED_MOTION, useMediaQuery } from '../useMediaQuery';

const DURATION_MS = 380;

/** A number that counts to each new value. It starts at `from`, or at the value itself. */
export function CountUp({ value, from = value }: { value: number; from?: number }) {
  const still = useMediaQuery(REDUCED_MOTION);
  const [shown, setShown] = useState(from);
  const current = useRef(from);

  useEffect(() => {
    const start = current.current;
    if (start === value) return;
    const startedAt = performance.now();
    let frame = 0;
    const step = () => {
      const progress = still ? 1 : Math.min(1, (performance.now() - startedAt) / DURATION_MS);
      current.current = Math.round(start + (value - start) * (1 - (1 - progress) ** 3));
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(frame);
  }, [value, still]);

  return <>{formatNumber(shown)}</>;
}
