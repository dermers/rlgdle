import { describe, expect, it, vi } from 'vitest';
import { POEM_MAX_WORDS, canAdd, isAllowedPoem, poemBank, poemText, removeAt } from '../../src/play/poem';
import { earned, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

describe('poemBank', () => {
  it('collects badge poem words, badge words and words in the roll', () => {
    const roll = record(undefined, { badges: [earned('typo', 10, 'queen'), earned('echo')], words: ['nee', 'en'] });
    expect(poemBank(roll).words).toEqual(['typo', 'almost', 'queen', 'echo', 'sound', 'nee', 'en']);
  });

  it('skips badges that no longer exist, but keeps the word they found', () => {
    const roll = record(undefined, { badges: [earned('retired', 10, 'quern'), earned('echo')], words: [] });
    expect(poemBank(roll).words).toEqual(['quern', 'echo', 'sound']);
  });

  it('offers each word once, and leaves out the ones that are always there', () => {
    const roll = record(undefined, { badges: [earned('real-word', 10, 'queen')], words: ['queen', 'that', 'be'] });
    expect(poemBank(roll).words).toEqual(['real', 'word', 'crown', 'queen']);
  });

  it('keeps the words of a saved poem, even if its badge has since gone', () => {
    const roll = record(undefined, { badges: [], words: [], poem: ['the', 'lantern', ','] });
    expect(poemBank(roll).words).toEqual(['lantern']);
    expect(isAllowedPoem(roll, ['my', 'lantern'])).toBe(true);
  });

  it('always offers the linking words and punctuation', () => {
    const { linking, punctuation } = poemBank(record());
    expect(linking.join(' ')).toBe('a the and of to in on is my you I we not with for but it be that are your so');
    expect(punctuation).toEqual([',', '—', '.']);
  });
});

describe('canAdd', () => {
  const roll = record();

  it('lets each word be used once', () => {
    for (const word of ['crown', 'queen']) {
      expect(canAdd(roll, [], word)).toBe(true);
      expect(canAdd(roll, ['the', word], word)).toBe(false);
    }
  });

  it('lets linking words repeat', () => {
    expect(canAdd(roll, ['the', 'the', 'the'], 'the')).toBe(true);
  });

  it('refuses anything outside the bank', () => {
    for (const token of ['banana', '', ' ', 'Crown', '!', 'toString']) expect(canAdd(roll, [], token)).toBe(false);
  });

  it('stops at the word limit, not counting punctuation', () => {
    const eleven = Array<string>(POEM_MAX_WORDS - 1).fill('the');
    expect(canAdd(roll, ['the', ',', 'the', '—', ...eleven.slice(2), '.'], 'crown')).toBe(true);
    const twelve = [...eleven, 'the'];
    expect(canAdd(roll, twelve, 'crown')).toBe(false);
    expect(canAdd(roll, twelve, 'the')).toBe(false);
    expect(canAdd(roll, twelve, '.')).toBe(true);
  });
});

it.each([',', '—', '.'])('allows "%s" only straight after a word', (mark) => {
  expect(canAdd(record(), [], mark)).toBe(false);
  expect(canAdd(record(), ['the'], mark)).toBe(true);
  for (const before of [',', '—', '.']) expect(canAdd(record(), ['the', before], mark)).toBe(false);
  expect(canAdd(record(), ['the', ',', 'crown'], mark)).toBe(true);
});

it('checks a whole poem', () => {
  expect(isAllowedPoem(record(), [])).toBe(true);
  expect(isAllowedPoem(record(), ['the', 'queen', 'is', 'not', 'in', '.'])).toBe(true);
  expect(isAllowedPoem(record(), ['crown', 'crown'])).toBe(false);
  expect(isAllowedPoem(record(), ['banana'])).toBe(false);
  expect(isAllowedPoem(record(), ['.', 'crown'])).toBe(false);
  expect(isAllowedPoem(record(), ['crown', '—', ',', 'the'])).toBe(false);
  expect(isAllowedPoem(record(), Array<string>(13).fill('the'))).toBe(false);
});

it('spaces punctuation properly', () => {
  expect(poemText([])).toBe('');
  expect(poemText(['the', 'queen', ',', 'my', 'queen', '.'])).toBe('the queen, my queen.');
  expect(poemText(['hold', '—', 'together'])).toBe('hold — together');
});

describe('removeAt', () => {
  const remove = (poem: string[], index: number) => removeAt(record(), poem, index);

  it('takes out one word or mark', () => {
    expect(remove(['the', 'queen', '.'], 1)).toEqual(['the', '.']);
    expect(remove(['the', 'the', 'queen'], 0)).toEqual(['the', 'queen']);
    expect(remove(['the', ',', 'queen'], 1)).toEqual(['the', 'queen']);
  });

  it('also takes punctuation left with no word before it', () => {
    expect(remove(['the', ',', 'queen', '.'], 2)).toEqual(['the', ',']);
    expect(remove(['the', ',', 'queen', '.'], 0)).toEqual(['queen', '.']);
    expect(remove(['the', '.'], 0)).toEqual([]);
  });

  it('never leaves a poem that would be refused', () => {
    const poem = ['the', ',', 'queen', '—', 'my', 'crown', ',', 'word', '.'];
    poem.forEach((_, i) => expect(isAllowedPoem(record(), remove(poem, i))).toBe(true));
  });
});
