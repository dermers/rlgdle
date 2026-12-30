import { describe, expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { randomLetters } from '../../src/game';
import { FRAMES_PER_LETTER, lockedCount, revealFrames, settledCount } from '../../src/ui/reveal/frames';
import { blockedTerms, seededRandom } from '../game/shared';

// In capitals, like the frames. Otherwise nothing here could ever fail.
const blocked = blockedTerms().map((term) => term.toUpperCase());

describe('revealFrames', () => {
  it('never shows a blocked term, never changes a locked letter, and ends on the roll', () => {
    expect(blocked.length).toBeGreaterThan(0);
    let badFrames = 0;
    let changedLocks = 0;
    for (let seed = 0; seed < 500; seed += 1) {
      const random = seededRandom(seed);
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
    expect(revealFrames('QUEEN', seededRandom(7))).toEqual(revealFrames('QUEEN', seededRandom(7)));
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

  it('never shows a blocked term by itself while an ordinary word around it locks', () => {
    let badFrames = 0;
    for (const word of readOrdinaryWords()) {
      const letters = word.toUpperCase();
      for (let seed = 0; seed < 40; seed += 1) {
        const texts = revealFrames(letters, seededRandom(seed)).map((frame) => frame.join(''));
        expect(texts.at(-1)).toBe(letters);
        badFrames += texts.filter((text) => text !== letters && blocked.some((term) => text.includes(term))).length;
      }
    }
    expect(badFrames).toBe(0);
  });

  it('locks the rest of an ordinary word before a blocked term in it could stand alone', () => {
    expect([1, 2, 3, 4, 5].map((locked) => settledCount('SPICE', locked))).toEqual([1, 2, 3, 5, 5]);
    expect([1, 2, 3, 4, 5].map((locked) => settledCount('NIGHT', locked))).toEqual([1, 2, 5, 5, 5]);
    expect([1, 2, 3, 4, 5].map((locked) => settledCount('QUEEN', locked))).toEqual([1, 2, 3, 4, 5]);
  });

  it('locks one letter at a time, left to right', () => {
    expect(lockedCount(0)).toBe(0);
    expect(lockedCount(FRAMES_PER_LETTER - 1)).toBe(0);
    expect(lockedCount(FRAMES_PER_LETTER)).toBe(1);
    expect(lockedCount(FRAMES_PER_LETTER * 5)).toBe(5);
  });
});
