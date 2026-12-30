import { expect, it, vi } from 'vitest';
import { badgesFound, bestRoll, collection, isNewBadge, lifetimeEp } from '../../src/play/collection';
import type { Save } from '../../src/play/types';
import { earned, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

const first = record('2026-12-28', { ep: 50, badges: [earned('echo')] });
const second = record('2026-12-29', { ep: 90, badges: [earned('typo'), earned('echo')] });
const third = record('2026-12-30', { ep: 90, badges: [earned('typo')] });
const save: Save = { schema: 1, rolls: [first, second, third] };
const empty: Save = { schema: 1, rolls: [] };

it('counts each badge and remembers the first day', () => {
  expect(collection(save)).toEqual(
    new Map([
      ['echo', { count: 2, firstDay: '2026-12-28' }],
      ['typo', { count: 2, firstDay: '2026-12-29' }],
    ]),
  );
  expect(collection(empty).size).toBe(0);
});

it('calls a badge new only on the first roll that earned it', () => {
  expect(isNewBadge(save, first, 'echo')).toBe(true);
  expect(isNewBadge(save, second, 'echo')).toBe(false);
  expect(isNewBadge(save, second, 'typo')).toBe(true);
  expect(isNewBadge(save, third, 'typo')).toBe(false);
});

it('gives the same answer whether or not the roll is saved yet', () => {
  expect(isNewBadge({ schema: 1, rolls: [first] }, second, 'typo')).toBe(true);
  expect(isNewBadge({ schema: 1, rolls: [first] }, second, 'echo')).toBe(false);
});

it('does not call a badge new if the roll never earned it', () => {
  expect(isNewBadge(save, third, 'real-word')).toBe(false);
});

it('totals EP', () => {
  expect(lifetimeEp(save)).toBe(230);
  expect(lifetimeEp(empty)).toBe(0);
});

it('finds the best roll, keeping the earliest on a tie', () => {
  expect(bestRoll(save)).toBe(second);
  expect(bestRoll(empty)).toBeUndefined();
});

it('counts the badges found, leaving out any that no longer exist', () => {
  expect(badgesFound(save)).toBe(2);
  expect(badgesFound({ schema: 1, rolls: [record('2026-12-28', { badges: [earned('retired'), earned('echo')] })] })).toBe(1);
  expect(badgesFound(empty)).toBe(0);
});
