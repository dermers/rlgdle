import type { Tier } from '../../game';
import { FRAMES_PER_LETTER, lockedCount } from './frames';

/** How long each letter spins before it locks. The last one is made to wait. Six seconds in all. */
const SPIN_MS = [1000, 1000, 1100, 1250, 1650];
const LONG_LAST_SPIN_MS = 2550;
const PAID_AFTER_LOCK_MS = 100;

const WORD_AFTER_LOCK_MS = 450;
const WORD_LASTS_MS: Record<number, number> = { 3: 400, 4: 600, 5: 1000 };
const LETTERS_CARD_AFTER_LOCK_MS = 650;
const LETTERS_CARD_AFTER_WORD_MS = 250;

const FIRST_PATTERN_MS = 450;
/** Common badges share this time between them, so a long list goes by quickly. */
const COMMON_PATTERNS_MS = 4400;
const SLOWEST_COMMON_STEP_MS = 550;
/** The wait before each of the best three. */
const BEST_STEPS_MS = [650, 800, 1000];
const PAUSE_BEFORE_BIG_BADGE_MS = 700;
const BEAT_AFTER_BADGES_MS = 850;

export interface RevealPlan {
  /** Badges that aren't for single letters. */
  patterns: number;
  /** Letters in the longest hidden word, or 0 when there is none of three or more. */
  wordLength: number;
  /** The best badge is Epic or higher. */
  bigFinish: boolean;
  longLastSpin: boolean;
}

/** All times are in milliseconds from the first spinning frame. */
export interface Timeline {
  frameTimes: number[];
  /** When each locked letter adds its EP. */
  paidTimes: number[];
  /** When the hidden word lights up and goes out again, if there is one. */
  word: { from: number; to: number } | undefined;
  lettersCardAt: number;
  /** When each pattern badge lands, lowest EP first. */
  badgeTimes: number[];
  finishAt: number;
}

export interface RevealView {
  frame: number;
  locked: number;
  /** Locked letters whose EP is in the total. */
  paid: number;
  word: 'waiting' | 'now' | 'done';
  lettersCard: boolean;
  patterns: number;
  finished: boolean;
}

export function buildTimeline({ patterns, wordLength, bigFinish, longLastSpin }: RevealPlan): Timeline {
  const frameTimes = [0];
  SPIN_MS.forEach((spin, letter) => {
    const long = longLastSpin && letter === SPIN_MS.length - 1;
    // Later letters slow down as they settle.
    const drag = long ? 5 : letter * 0.5;
    const weights = Array.from({ length: FRAMES_PER_LETTER }, (_, tick) => 1 + drag * (tick / FRAMES_PER_LETTER) ** 3);
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const lockAt = frameTimes.at(-1)! + (long ? LONG_LAST_SPIN_MS : spin);
    for (const weight of weights) frameTimes.push(frameTimes.at(-1)! + ((long ? LONG_LAST_SPIN_MS : spin) * weight) / total);
    frameTimes[frameTimes.length - 1] = lockAt;
  });
  const lastLock = frameTimes.at(-1)!;
  const paidTimes = SPIN_MS.map((_, letter) => frameTimes[(letter + 1) * FRAMES_PER_LETTER]! + PAID_AFTER_LOCK_MS);

  const wordLasts = WORD_LASTS_MS[wordLength];
  const wordFrom = lastLock + WORD_AFTER_LOCK_MS;
  const word = wordLasts === undefined ? undefined : { from: wordFrom, to: wordFrom + wordLasts };
  const lettersCardAt = word ? word.to + LETTERS_CARD_AFTER_WORD_MS : lastLock + LETTERS_CARD_AFTER_LOCK_MS;

  const firstBest = patterns - BEST_STEPS_MS.length;
  const commonStep = Math.min(SLOWEST_COMMON_STEP_MS, COMMON_PATTERNS_MS / Math.max(1, firstBest));
  const badgeTimes: number[] = [];
  for (let i = 0; i < patterns; i += 1) {
    const step = i === 0 ? FIRST_PATTERN_MS : (BEST_STEPS_MS[i - firstBest] ?? commonStep);
    const pause = bigFinish && i > 0 && i === patterns - 1 ? PAUSE_BEFORE_BIG_BADGE_MS : 0;
    badgeTimes.push((badgeTimes[i - 1] ?? lettersCardAt) + step + pause);
  }
  const finishAt = (badgeTimes.at(-1) ?? lettersCardAt) + BEAT_AFTER_BADGES_MS;
  return { frameTimes, paidTimes, word, lettersCardAt, badgeTimes, finishAt };
}

export function viewAt(timeline: Timeline, elapsed: number): RevealView {
  const frame = Math.max(0, countUpTo(timeline.frameTimes, elapsed) - 1);
  const { word } = timeline;
  return {
    frame,
    locked: lockedCount(frame),
    paid: countUpTo(timeline.paidTimes, elapsed),
    word: !word || elapsed < word.from ? 'waiting' : elapsed < word.to ? 'now' : 'done',
    lettersCard: elapsed >= timeline.lettersCardAt,
    patterns: countUpTo(timeline.badgeTimes, elapsed),
    finished: elapsed >= timeline.finishAt,
  };
}

/** When the view next changes, or undefined once the reveal is over. */
export function nextEventAt(timeline: Timeline, elapsed: number): number | undefined {
  const { frameTimes, paidTimes, word, lettersCardAt, badgeTimes, finishAt } = timeline;
  const later = [...frameTimes, ...paidTimes, ...(word ? [word.from, word.to] : []), lettersCardAt, ...badgeTimes, finishAt]
    .filter((time) => time > elapsed);
  return later.length > 0 ? Math.min(...later) : undefined;
}

function countUpTo(times: number[], elapsed: number): number {
  return times.filter((time) => time <= elapsed).length;
}

/** Share stays out of reach until just after it appears, so a late tap on Skip can't press it. */
export const shareReadyAfter = (tier: Tier): number => 1200 + (tier === 'mythic' ? 900 : 0);
