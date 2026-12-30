import { useEffect, useState } from 'react';
import { msUntilNextDay } from '../../play';
import type { Clock } from './useGame';

const RETRY_MS = 5000;

/**
 * Milliseconds until the next roll, updated each second. Calls `onZero` when it runs out, and keeps
 * calling every few seconds until a new clock arrives.
 */
export function useCountdown(clock: Clock, onZero: () => void): number {
  const endsAt = clock.readAt + msUntilNextDay(clock.hostMs);
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const time = performance.now();
      const left = endsAt - time;
      setNow(time);
      if (left > 0) {
        timer = setTimeout(tick, left % 1000 || 1000);
      } else {
        onZero();
        timer = setTimeout(tick, RETRY_MS);
      }
    };
    tick();
    return () => clearTimeout(timer);
  }, [endsAt, onZero]);

  return Math.max(0, endsAt - now);
}
