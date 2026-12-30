import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { randomLetters } from '../../src/game';
import { FRAMES_PER_LETTER, lockedCount, revealFrames } from '../../src/ui/reveal/frames';
import { seeded } from './seeded';

/** Decoded here at run time, independently of the shipped guard. Never print these. */
const blocked = readFileSync(new URL('../../data/blocked.rot13.txt', import.meta.url), 'utf8')
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) =>
    line
      .toUpperCase()
      .replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + 13) % 26) + 65)),
  );

describe('revealFrames', () => {
  it('never shows a blocked term, never changes a locked letter, and ends on the roll', () => {
    expect(blocked.length).toBeGreaterThan(0);
    let badFrames = 0;
    let changedLocks = 0;
    for (let seed = 0; seed < 500; seed += 1) {
      const random = seeded(seed);
      const letters = randomLetters(random);
      const frames = revealFrames(letters, random);
      expect(frames).toHaveLength(FRAMES_PER_LETTER * 5 + 1);
      frames.forEach((frame, index) => {
        const text = frame.join('');
        if (!/^[A-Z]{5}$/.test(text) || blocked.some((term) => text.includes(term))) badFrames += 1;
        const locked = lockedCount(index);
        if (text.slice(0, locked) !== letters.slice(0, locked)) changedLocks += 1;
      });
      expect(frames.at(-1)!.join('')).toBe(letters);
    }
    // Counts only, so a failure can't print a blocked term.
    expect(badFrames).toBe(0);
    expect(changedLocks).toBe(0);
  });

  it('is pure: the same inputs give the same frames', () => {
    expect(revealFrames('QUEEN', seeded(7))).toEqual(revealFrames('QUEEN', seeded(7)));
  });

  it('stays clean and finishes when the random source is stuck on the start of a blocked term', () => {
    let badFrames = 0;
    for (const term of blocked) {
      let i = 0;
      const stuck = () => term.charCodeAt(i++ % term.length) - 65;
      for (const frame of revealFrames('QUEEN', stuck)) {
        if (blocked.some((other) => frame.join('').includes(other))) badFrames += 1;
      }
    }
    expect(badFrames).toBe(0);
  });

  it('locks one letter at a time, left to right', () => {
    expect(lockedCount(0)).toBe(0);
    expect(lockedCount(FRAMES_PER_LETTER - 1)).toBe(0);
    expect(lockedCount(FRAMES_PER_LETTER)).toBe(1);
    expect(lockedCount(FRAMES_PER_LETTER * 5)).toBe(5);
  });
});
