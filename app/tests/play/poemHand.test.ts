import { expect, it, vi } from 'vitest';
import { HAND_SIZE, dealHand, shuffledBadgeWords } from '../../src/play/poemHand';
import { earned, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

const roll = record(undefined, {
  badges: ['real-word', 'double-letter', 'echo', 'typo', 'quebec', 'uniform'].map((id) => earned(id)),
  words: ['queen', 'sound'],
});

it('shuffles the badge words, without the ones already in the letters', () => {
  const words = shuffledBadgeWords(roll);
  expect(words.toSorted()).toEqual(
    ['real', 'word', 'crown', 'double', 'letter', 'twin', 'echo', 'typo', 'almost', 'quebec', 'quiet', 'uniform', 'under'].toSorted(),
  );
  expect(words.slice(0, 3)).not.toEqual(['real', 'word', 'crown']);
});

it('always shuffles one roll the same way, and other days differently', () => {
  expect(shuffledBadgeWords(roll)).toEqual(shuffledBadgeWords({ ...roll, poem: ['crown'] }));
  expect(shuffledBadgeWords({ ...roll, day: '2026-12-31' })).not.toEqual(shuffledBadgeWords(roll));
});

it('deals every word before any comes round again', () => {
  const words = Array.from({ length: 30 }, (_, i) => `w${i}`);
  const hands = [0, 1, 2].map((turn) => dealHand(words, turn));
  for (const hand of hands) expect(new Set(hand).size).toBe(HAND_SIZE);
  expect(new Set(hands.flat()).size).toBe(30);
  expect(hands[0]).toEqual(words.slice(0, 12));
});

it('deals what there is when there are few words', () => {
  expect(dealHand(['a', 'b'], 0)).toEqual(['a', 'b']);
  expect(dealHand(['a', 'b'], 5)).toEqual(['a', 'b']);
  expect(dealHand([], 0)).toEqual([]);
});
