import { useEffect, useState } from 'react';
import { canStillSpell, secureRandom, type ScoredRoll } from '../../game';
import { splitBadges, wordMoment } from '../result';
import { badgeTier, isBigTier } from '../tiers';
import { revealFrames, settledCount } from './frames';
import { buildTimeline, nextEventAt, viewAt, type RevealView } from './timeline';

export interface RevealState extends Omit<RevealView, 'frame'> {
  letters: string[];
}

/** Plays the reveal while `playing`, then calls `onFinish`. Otherwise gives the finished roll. */
export function useReveal(roll: ScoredRoll, playing: boolean, onFinish: () => void): RevealState {
  const [{ frames, timeline }] = useState(() => {
    const { patterns } = splitBadges(roll);
    return {
      frames: playing ? revealFrames(roll.letters, secureRandom) : [],
      timeline: buildTimeline({
        patterns: patterns.length,
        wordLength: wordMoment(roll).length,
        // Crickets isn't a big badge, but the joke needs the silence.
        bigFinish: isBigTier(badgeTier(patterns[0])) || patterns[0]?.id === 'crickets',
        // Judged from the letters already on show, so it gives nothing away.
        longLastSpin: canStillSpell(roll.letters.slice(0, 4)),
      }),
    };
  });
  const [view, setView] = useState(() => viewAt(timeline, 0));

  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const elapsed = performance.now() - start;
      const next = viewAt(timeline, elapsed);
      setView(next);
      if (next.finished) onFinish();
      else timer = setTimeout(step, nextEventAt(timeline, elapsed)! - elapsed);
    };
    step();
    return () => clearTimeout(timer);
  }, [playing, timeline, onFinish]);

  if (!playing) return { ...viewAt(timeline, timeline.finishAt), word: 'done', letters: [...roll.letters] };
  return { ...view, locked: settledCount(roll.letters, view.locked), letters: frames[view.frame]! };
}
