import type { Game } from '../state/useGame';

const PROBLEMS = {
  offline: "Can't roll right now. Check your connection and try again.",
  storage: "Your browser is blocking saved data, so your roll can't be kept. Allow it and try again.",
};

export function GenerateButton({ game }: { game: Game }) {
  const rolling = game.phase === 'rolling';
  return (
    <div className="generate-area">
      <button type="button" className="generate" aria-disabled={rolling} onClick={() => void game.roll()}>
        {rolling ? 'Rolling' : 'Generate'}
      </button>
      <div role="alert">{game.error && <p className="problem">{PROBLEMS[game.error]}</p>}</div>
    </div>
  );
}
