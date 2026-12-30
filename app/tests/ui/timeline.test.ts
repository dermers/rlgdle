import { describe, expect, it } from 'vitest';
import { FRAMES_PER_LETTER } from '../../src/ui/reveal/frames';
import { buildTimeline, nextEventAt, viewAt, type RevealPlan } from '../../src/ui/reveal/timeline';

const plan = (over: Partial<RevealPlan> = {}): RevealPlan => ({
  patterns: 7,
  wordLength: 0,
  bigFinish: false,
  longLastSpin: false,
  ...over,
});
const seconds = (ms: number) => Math.round(ms / 10) / 100;
const gapsOf = (times: number[]) => times.slice(1).map((time, i) => seconds(time - times[i]!));

describe('letters', () => {
  it('locks the tiles at 1.00, 2.00, 3.10, 4.35 and 6.00 seconds', () => {
    const { frameTimes } = buildTimeline(plan());
    const locks = [1, 2, 3, 4, 5].map((n) => seconds(frameTimes[n * FRAMES_PER_LETTER]!));
    expect(locks).toEqual([1, 2, 3.1, 4.35, 6]);
  });

  it('can hold the last tile until 6.90 without moving the others', () => {
    const { frameTimes } = buildTimeline(plan({ longLastSpin: true }));
    expect(seconds(frameTimes[4 * FRAMES_PER_LETTER]!)).toBe(4.35);
    expect(seconds(frameTimes.at(-1)!)).toBe(6.9);
    const lastGaps = gapsOf(frameTimes).slice(-FRAMES_PER_LETTER);
    expect(lastGaps.at(-1)).toBeGreaterThan(lastGaps[0]! * 3);
  });

  it('pays for each letter a tenth of a second after its tile locks', () => {
    const timeline = buildTimeline(plan());
    expect(viewAt(timeline, 1050)).toMatchObject({ locked: 1, paid: 0 });
    expect(viewAt(timeline, 1101)).toMatchObject({ locked: 1, paid: 1 });
    expect(viewAt(timeline, 6101)).toMatchObject({ locked: 5, paid: 5, lettersCard: false, patterns: 0 });
  });
});

describe('word moment', () => {
  it.each([
    [0, 6.65],
    [3, 7.1],
    [4, 7.3],
    [5, 7.7],
  ])('a word of %i letters puts the letters card at %d seconds', (wordLength, at) => {
    expect(seconds(buildTimeline(plan({ wordLength })).lettersCardAt)).toBe(at);
  });

  it('starts 0.45 seconds after the last lock, and only when there is a word', () => {
    const word = buildTimeline(plan({ wordLength: 4 }));
    expect(viewAt(word, 6440).word).toBe('waiting');
    expect(viewAt(word, 6460).word).toBe('now');
    expect(viewAt(word, 7100).word).toBe('done');
    expect(viewAt(buildTimeline(plan()), 6460).word).toBe('waiting');
  });
});

describe('badges', () => {
  it('matches the agreed example: a real word with seven patterns finishes at 14.7', () => {
    const timeline = buildTimeline(plan({ wordLength: 5, bigFinish: true, longLastSpin: true }));
    expect(seconds(timeline.finishAt)).toBe(14.7);
    expect(gapsOf(timeline.badgeTimes)).toEqual([0.55, 0.55, 0.55, 0.65, 0.8, 1.7]);
  });

  it('starts 0.45 after the letters card, however few there are', () => {
    for (const patterns of [1, 2, 3, 4, 30]) {
      const { badgeTimes, lettersCardAt } = buildTimeline(plan({ patterns }));
      expect(badgeTimes).toHaveLength(patterns);
      expect(seconds(badgeTimes[0]! - lettersCardAt)).toBe(0.45);
    }
    expect(gapsOf(buildTimeline(plan({ patterns: 3 })).badgeTimes)).toEqual([0.8, 1]);
  });

  it('hurries through a long list but still slows down for the best three', () => {
    const gaps = gapsOf(buildTimeline(plan({ patterns: 25 })).badgeTimes);
    expect(gaps[0]).toBe(0.2);
    expect(gaps.slice(-3)).toEqual([0.65, 0.8, 1]);
  });

  it('takes ten seconds at most, however many badges there are', () => {
    for (let patterns = 0; patterns <= 40; patterns += 1) {
      const { lettersCardAt, finishAt } = buildTimeline(plan({ patterns, bigFinish: true }));
      expect(finishAt - lettersCardAt).toBeLessThanOrEqual(10_000);
    }
  });

  it('finishes even when a roll earned nothing but its letters', () => {
    const timeline = buildTimeline(plan({ patterns: 0 }));
    expect(seconds(timeline.finishAt - timeline.lettersCardAt)).toBe(0.85);
  });
});

it('wakes for every change, in order, and then stops', () => {
  const timeline = buildTimeline(plan({ wordLength: 3 }));
  const views: string[] = [JSON.stringify(viewAt(timeline, 0))];
  let at = nextEventAt(timeline, 0);
  while (at !== undefined && views.length < 500) {
    views.push(JSON.stringify(viewAt(timeline, at)));
    at = nextEventAt(timeline, at);
  }
  expect(new Set(views).size).toBe(views.length);
  expect(viewAt(timeline, timeline.finishAt)).toEqual({
    frame: FRAMES_PER_LETTER * 5,
    locked: 5,
    paid: 5,
    word: 'done',
    lettersCard: true,
    patterns: 7,
    finished: true,
  });
  expect(nextEventAt(timeline, timeline.finishAt)).toBeUndefined();
});
