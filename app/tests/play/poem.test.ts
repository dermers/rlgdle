import { describe, expect, it, vi } from 'vitest';
import { POEM_MAX_WORDS, canAdd, isAllowedPoem, poemBank, poemText } from '../../src/play/poem';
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

  it('always offers the linking words and punctuation', () => {
    const { linking, punctuation } = poemBank(record());
    expect(linking).toEqual(['a', 'the', 'and', 'of', 'to', 'in', 'on', 'is', 'my', 'you', 'I', 'we', 'not']);
    expect(punctuation).toEqual([',', '—', '.']);
  });
});

describe('canAdd', () => {
  const roll = record(); // "queen" is there twice: from the badge and from the roll

  it('lets each copy of a word be used once', () => {
    expect(canAdd(roll, [], 'crown')).toBe(true);
    expect(canAdd(roll, ['crown'], 'crown')).toBe(false);
    expect(canAdd(roll, ['queen'], 'queen')).toBe(true);
    expect(canAdd(roll, ['queen', 'queen'], 'queen')).toBe(false);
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
