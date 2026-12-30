import { describe, expect, it } from 'vitest';
import { FRAMES_PER_LETTER } from '../../src/ui/reveal/frames';
import { buildTimeline, nextEventAt, viewAt } from '../../src/ui/reveal/timeline';

describe('reveal timeline', () => {
  const timeline = buildTimeline(12, true);

  it('locks the last letter after about six seconds', () => {
    const last = timeline.frameTimes.at(-1)!;
    expect(timeline.frameTimes).toHaveLength(FRAMES_PER_LETTER * 5 + 1);
    expect(last).toBeGreaterThan(5500);
    expect(last).toBeLessThan(6500);
  });

  it('shows no badge until every letter is locked, then one at a time', () => {
    const lastFrame = timeline.frameTimes.at(-1)!;
    expect(viewAt(timeline, lastFrame)).toMatchObject({ locked: 5, badges: 0, finished: false });
    expect(viewAt(timeline, timeline.badgeTimes[0]!).badges).toBe(1);
    expect(viewAt(timeline, timeline.badgeTimes[11]!)).toMatchObject({ badges: 12, finished: false });
    expect(viewAt(timeline, timeline.finishAt).finished).toBe(true);
  });

  it('takes ten seconds at most, however many badges there are', () => {
    for (let count = 1; count <= 40; count += 1) {
      const t = buildTimeline(count, true);
      expect(t.finishAt - t.frameTimes.at(-1)!).toBeLessThanOrEqual(10_000);
    }
  });

  it('hurries through the common badges and slows down for the best three', () => {
    const { badgeTimes } = buildTimeline(24, true);
    const gaps = badgeTimes.slice(1).map((time, i) => time - badgeTimes[i]!);
    const [third, second, best] = gaps.slice(-3) as [number, number, number];
    expect(Math.max(...gaps.slice(0, -3))).toBeLessThan(third);
    expect(third).toBeLessThan(second);
    expect(second).toBeLessThan(best);
  });

  it('steps through every event in order and then stops', () => {
    let at: number | undefined = 0;
    let steps = 0;
    while (at !== undefined && steps < 500) {
      at = nextEventAt(timeline, at);
      steps += 1;
    }
    expect(steps).toBe(timeline.frameTimes.length - 1 + 12 + 1 + 1);
  });
});
