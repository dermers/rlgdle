import { describe, expect, test } from 'vitest';
import { readDictionaryData } from '../../scripts/dictionary-data';
import { createBestPlays, tilesFor } from '../../src/game/bestPlay';
import { toNumbers } from '../../src/game/letters';
import { wordPoints } from '../../src/game/scrabble';

const data = readDictionaryData();
/** Everyday words first, so that a tie goes to the more familiar one. */
const words = [
  ...data.everyday.split(' ').filter((word) => word.length <= 5),
  ...data.words.split(' '),
];
const bestPlay = createBestPlays(words);

describe('best play', () => {
  test.each([
    ['ZTIQU', 'quiz', 22],
    ['HKWAC', 'whack', 17],
    ['ARZBE', 'zebra', 16],
    ['JKOEB', 'joke', 15],
    ['ZIPLX', 'zip', 14],
    ['XQJOY', 'joy', 13],
  ])('%s makes %s for %i', (letters, word, points) => {
    expect(bestPlay(toNumbers(letters))).toEqual({ word, points });
  });

  test('finds nothing when no letters make a word', () => {
    expect(bestPlay(toNumbers('BXKDV'))).toBeUndefined();
  });

  test('never scores more than 33', () => {
    expect(Math.max(...words.map(wordPoints))).toBe(33);
  });

  test('gives a tie to the word earlier in the list', () => {
    const letters = toNumbers('ANTOX');
    expect(createBestPlays(['an', 'to'])(letters)?.word).toBe('an');
    expect(createBestPlays(['to', 'an'])(letters)?.word).toBe('to');
    expect(createBestPlays(['on', 'no'])(letters)?.word).toBe('on');
    expect(createBestPlays(['no', 'on'])(letters)?.word).toBe('no');
  });
});

describe('tiles for a word', () => {
  test.each([
    ['zip', 'ZIPLX', [0, 1, 2]],
    ['joy', 'JOOYX', [0, 1, 3]],
    ['puff', 'FPUFF', [0, 1, 2, 3]],
  ])('%s in %s', (word, letters, tiles) => {
    expect(tilesFor(word, toNumbers(letters))).toEqual(tiles);
  });
});
