import { expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { canName } from '../../src/game';
import { hideBlocked } from '../../src/play/hideBlocked';
import { blockedTerms } from '../game/support';
import { earned, record } from './helpers';

const [term] = blockedTerms().filter(({ length }) => length === 4);
const ordinary = readOrdinaryWords();
const shown = (over: Parameters<typeof record>[1]) => hideBlocked({ schema: 1, rolls: [record('2026-12-30', over)] }).rolls[0]!;
// Booleans and counts only, so a failure can't print a term.

it('names no blocked term, but every ordinary word', () => {
  expect(blockedTerms().filter((word) => canName(word)).length).toBe(0);
  expect(ordinary.filter((word) => !canName(word))).toEqual([]);
  expect(canName('queen')).toBe(true);
});

it('hides a badge word that has been blocked since, and keeps the badge', () => {
  const { badges } = shown({ badges: [earned('scrambled', 9, term), earned('typo', 5, 'queen')] });
  expect(badges.map(({ id, ep }) => [id, ep])).toEqual([['scrambled', 9], ['typo', 5]]);
  expect(badges[0]!.word === undefined).toBe(true);
  expect(badges[1]!.word).toBe('queen');
});

it('leaves it out of the words and the poem', () => {
  const roll = shown({ words: [term!, 'moon'], poem: ['moon', term!, ',', 'queen', '.'] });
  expect(roll.words.length).toBe(1);
  expect(roll.poem.join(' ') === 'moon , queen .').toBe(true);
});

it('leaves a longer word out of the poem if a badge of the same roll named it', () => {
  const long = `${term}s`.padEnd(6, 's');
  expect(shown({ badges: [earned('typo', 5, long)], poem: ['moon', long] }).poem.length).toBe(1);
});

it('keeps ordinary words and longer poem words that only contain one', () => {
  const poem = [ordinary[0]!, `${term}xyz`];
  expect(shown({ poem }).poem.length).toBe(2);
});
