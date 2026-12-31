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

it('gives Crickets the headline', () => {
  expect(near(['crickets'], ['all-different'])).toEqual({ screen: 'Nothing but crickets.', share: 'Nothing but crickets' });
});

it('names a decoded word before two changes, and a dialed one last', () => {
  expect(near(['autocorrect', 'picks'], ['wrong-number', 'hello'], ['secret-decoder', 'apple'])).toEqual({
    screen: 'Shift every letter and you get APPLE.',
    share: 'Shifts into APPLE',
  });
  expect(near(['wrong-number', 'hello'], ['autocorrect', 'picks']).screen).toBe('Two changes from PICKS.');
  expect(near(['wrong-number', 'hello'])).toEqual({
    screen: 'On an old phone, it dials the same as HELLO.',
    share: 'Dials the same as HELLO',
  });
  expect(near(['wrong-number']).screen).toBe('Pure alphabet soup.');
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

it.each([
  ['fiesta', 'Spanish', 'es'],
  ['magnifique', 'French', 'fr'],
  ['maravilha', 'Portuguese', 'pt'],
  ['sehr-gut', 'German', 'de'],
])('says which language the word is in for %s', (id, language, code) => {
  expect(near([id, 'fuego'])).toEqual({
    screen: `You spelled FUEGO, in ${language}.`,
    share: `Spells a word in ${language}`,
    foreign: { word: 'FUEGO', language: code },
  });
});

it('names every language, always in the same order', () => {
  // Badges are saved highest EP first, which is not the order the languages are named in.
  const two = near(['magnifique', 'porte'], ['fiesta', 'porte']);
  expect(two.screen).toBe('You spelled PORTE, in Spanish and French.');
  expect(two.share).toBe('Spells a word in Spanish and French');
  expect(near(['maravilha', 'a'], ['fiesta', 'a'], ['magnifique', 'a']).share).toBe(
    'Spells a word in Spanish, French and Portuguese',
  );
  expect(near(['sehr-gut', 'a'], ['maravilha', 'a'], ['fiesta', 'a'], ['magnifique', 'a']).screen).toBe(
    'You spelled A, in Spanish, French, Portuguese and German.',
  );
});

it('puts an English word first, and another language before a near miss', () => {
  expect(near(['fiesta', 'queen'], ['real-word', 'queen']).screen).toBe('You spelled QUEEN.');
  expect(near(['swapped', 'picks'], ['fiesta', 'fuego']).screen).toBe('You spelled FUEGO, in Spanish.');
});

it('leaves shorter words in other languages to their cards', () => {
  expect(near(['por-favor', 'hola']).screen).toBe('Pure alphabet soup.');
});
