import { FRAMES_PER_LETTER, lockedCount } from './frames';

/** How long each letter spins before it locks. The last one is made to wait. About six seconds in all. */
const SPIN_MS = [1000, 1000, 1100, 1250, 1650];
const BEAT_AFTER_LETTERS_MS = 650;
/** Common badges share this time between them, so a long list goes by quickly. */
const COMMON_BADGES_MS = 4800;
const SLOWEST_COMMON_STEP_MS = 430;
/** The wait before each of the best three. */
const BEST_STEPS_MS = [600, 750, 950];
const PAUSE_BEFORE_BIG_BADGE_MS = 700;
const BEAT_AFTER_BADGES_MS = 850;

export interface Timeline {
  /** When each letter frame appears, in milliseconds from the start. */
  frameTimes: number[];
  /** When each badge lands, lowest EP first. */
  badgeTimes: number[];
  finishAt: number;
}

export interface RevealView {
  frame: number;
  locked: number;
  badges: number;
  finished: boolean;
}

export function buildTimeline(badgeCount: number, bigFinish: boolean): Timeline {
  const frameTimes = [0];
  SPIN_MS.forEach((duration, letter) => {
    // Later letters slow down as they settle.
    const weights = Array.from({ length: FRAMES_PER_LETTER }, (_, tick) => 1 + letter * 0.5 * (tick / FRAMES_PER_LETTER) ** 3);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    for (const weight of weights) frameTimes.push(frameTimes.at(-1)! + (duration * weight) / total);
  });

  const firstBadge = frameTimes.at(-1)! + BEAT_AFTER_LETTERS_MS;
  const firstBest = badgeCount - BEST_STEPS_MS.length;
  const commonStep = Math.min(SLOWEST_COMMON_STEP_MS, COMMON_BADGES_MS / Math.max(1, firstBest));
  const badgeTimes: number[] = [];
  for (let i = 0; i < badgeCount; i += 1) {
    const step = BEST_STEPS_MS[i - firstBest] ?? commonStep;
    const pause = bigFinish && i === badgeCount - 1 ? PAUSE_BEFORE_BIG_BADGE_MS : 0;
    badgeTimes.push(i === 0 ? firstBadge : badgeTimes[i - 1]! + step + pause);
  }
  return { frameTimes, badgeTimes, finishAt: (badgeTimes.at(-1) ?? firstBadge) + BEAT_AFTER_BADGES_MS };
}

export function viewAt(timeline: Timeline, elapsed: number): RevealView {
  const frame = Math.max(0, countUpTo(timeline.frameTimes, elapsed) - 1);
  return {
    frame,
    locked: lockedCount(frame),
    badges: countUpTo(timeline.badgeTimes, elapsed),
    finished: elapsed >= timeline.finishAt,
  };
}

/** When the view next changes, or undefined once the reveal is over. */
export function nextEventAt(timeline: Timeline, elapsed: number): number | undefined {
  return [...timeline.frameTimes, ...timeline.badgeTimes, timeline.finishAt].find((time) => time > elapsed);
}

function countUpTo(times: number[], elapsed: number): number {
  return times.filter((time) => time <= elapsed).length;
}
