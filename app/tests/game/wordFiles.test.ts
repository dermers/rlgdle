import { describe, expect, it } from 'vitest';
import { readDictionaryData, readOrdinaryWords } from '../../scripts/dictionary-data';
import { createWordFilter } from '../../scripts/word-filter';
import { encode, toNumbers } from '../../src/game/letters';
import { blockedTerms, dataLines, dictionary, excludedWords } from './support';

describe('word filter', () => {
  const isClean = createWordFilter(['bad'], ['rude'], ['badge']);

  it('drops words with a blocked term anywhere in them', () => {
    expect(['bad', 'badges', 'forbade', 'bed'].filter(isClean)).toEqual(['bed']);
  });

  it('keeps an ordinary word that contains one', () => {
    expect(isClean('badge')).toBe(true);
  });

  it('drops excluded words only when they match exactly', () => {
    expect(['rude', 'ruder', 'crude'].filter(isClean)).toEqual(['ruder', 'crude']);
  });

  it('has nothing left to remove from the committed lists', () => {
    const isAllowed = createWordFilter(blockedTerms(), excludedWords(), readOrdinaryWords());
    const words = [...dataLines('words.txt'), ...dataLines('everyday.txt').map((line) => line.split('\t')[0]!)];
    expect(words.filter((word) => !isAllowed(word)).length).toBe(0);
  });
});

describe('dictionary data', () => {
  it('ships each word once', () => {
    const { words, everyday } = readDictionaryData();
    const everydayWords = new Set(everyday.split(' '));
    expect(words.split(' ').filter((word) => everydayWords.has(word))).toEqual([]);
  });

  it('still knows every valid word, and no six-letter ones', () => {
    const words = dataLines('words.txt');
    const missing = words.filter((word) => !dictionary.isWord(encode(toNumbers(word)), word.length));
    expect(missing.length).toBe(0);
    expect(dictionary.isWord(encode(toNumbers('letter')), 6)).toBe(false);
  });
});
