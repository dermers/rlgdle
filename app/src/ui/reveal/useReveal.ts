import { useEffect, useState } from 'react';
import { secureRandom, type ScoredRoll } from '../../game';
import { badgeTier, isBigTier } from '../tiers';
import { revealFrames } from './frames';
import { buildTimeline, nextEventAt, viewAt } from './timeline';

export interface RevealState {
  letters: string[];
  /** How many letters, from the left, are final. */
  locked: number;
  /** How many badges have landed, lowest EP first. */
  badges: number;
}

/** Plays the reveal while `playing`, then calls `onFinish`. Otherwise gives the finished roll. */
export function useReveal(roll: ScoredRoll, playing: boolean, onFinish: () => void): RevealState {
  const [{ frames, timeline }] = useState(() => ({
    frames: playing ? revealFrames(roll.letters, secureRandom) : [],
    timeline: buildTimeline(roll.badges.length, isBigTier(badgeTier(roll.badges[0]))),
  }));
  const [view, setView] = useState(() => viewAt(timeline, 0));

  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const elapsed = performance.now() - start;
      const next = viewAt(timeline, elapsed);
      setView(next);
      const wakeAt = nextEventAt(timeline, elapsed);
      if (wakeAt === undefined) onFinish();
      else timer = setTimeout(step, wakeAt - elapsed);
    };
    step();
    return () => clearTimeout(timer);
  }, [playing, timeline, onFinish]);

  if (!playing) return { letters: [...roll.letters], locked: 5, badges: roll.badges.length };
  return { letters: frames[view.frame]!, locked: view.locked, badges: view.badges };
}
