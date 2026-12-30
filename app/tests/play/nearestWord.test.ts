import { expect, it } from 'vitest';
import { nearestWord } from '../../src/play/nearestWord';
import { earned, record } from './helpers';

const near = (...badges: [id: string, word?: string][]) =>
  nearestWord(record(undefined, { badges: badges.map(([id, word]) => earned(id, 10, word)) }));

it('says which word was spelled, and leaves it to the tiles in the share text', () => {
  expect(near(['real-word', 'queen'], ['scrambled', 'other'])).toEqual({
    screen: 'You spelled QUEEN.',
    share: undefined,
  });
});

it.each(['swapped', 'fat-finger', 'typo'])('says one change for %s', (id) => {
  expect(near([id, 'picks'])).toEqual({ screen: 'One change from PICKS.', share: 'One change from PICKS' });
});

it('names the word from Swapped, then Fat Finger, then Typo', () => {
  expect(near(['typo', 'c'], ['fat-finger', 'b'], ['swapped', 'a']).screen).toBe('One change from A.');
  expect(near(['typo', 'c'], ['fat-finger', 'b']).screen).toBe('One change from B.');
});

it('offers a shuffle before two changes', () => {
  expect(near(['autocorrect', 'chats'], ['scrambled', 'chant'])).toEqual({
    screen: 'Shuffle it and you get CHANT.',
    share: 'Shuffles into CHANT',
  });
  expect(near(['autocorrect', 'picks'])).toEqual({ screen: 'Two changes from PICKS.', share: 'Two changes from PICKS' });
});

it('admits it when nothing is close, whatever else the roll earned', () => {
  const soup = { screen: 'Pure alphabet soup.', share: 'Pure alphabet soup' };
  expect(near()).toEqual(soup);
  expect(near(['near-miss', 'duck'], ['backwords', 'motor'], ['typo'])).toEqual(soup);
});
