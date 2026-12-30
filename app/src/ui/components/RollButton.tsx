import { handOffFocus } from '../focus';
import type { Game } from '../state/useGame';

const PROBLEMS = {
  offline: 'Can’t roll right now. Check your connection and try again.',
  storage: 'Your browser is blocking saved data, so your roll can’t be kept. Allow it and try again.',
};

export function RollButton({ game }: { game: Game }) {
  const rolling = game.phase === 'rolling';
  return (
    <div className="roll-button-area">
      <button
        ref={handOffFocus}
        type="button"
        className="roll-button"
        aria-disabled={rolling}
        data-takes-focus
        onClick={() => void game.roll()}
      >
        {rolling ? 'Rolling' : 'Roll'}
      </button>
      <div role="alert">{game.error && <p className="problem">{PROBLEMS[game.error]}</p>}</div>
    </div>
  );
}
