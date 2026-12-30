import { formatCountdown } from '../../play';
import { useCountdown } from '../state/useCountdown';
import type { Clock } from '../state/useGame';

export function Countdown({ clock, onZero }: { clock: Clock; onZero: () => void }) {
  const left = useCountdown(clock, onZero);
  return (
    <p className="countdown">
      Next roll in <strong role="timer">{formatCountdown(left)}</strong>
    </p>
  );
}
