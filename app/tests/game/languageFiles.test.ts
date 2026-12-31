import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { fold } from '../../scripts/fold';
import { readRot13List } from '../../scripts/rot13';
import { createWordFilter } from '../../scripts/word-filter';
import { LANGUAGES } from '../../src/game/languages';
import { blockedTerms, dataLines, excludedWords } from './support';

describe('fold', () => {
  it.each([
    ['Straße', 'strasse'],
    ['niño', 'nino'],
    ['cœur', 'coeur'],
    ['über', 'uber'],
    ['coração', 'coracao'],
  ])('writes %s with plain letters', (word, plain) => {
    expect(fold(word)).toBe(plain);
  });
});

describe.each(LANGUAGES)('the %s word list', (code) => {
  const words = dataLines(`languages/${code}.txt`);
  const excludedLanguages = readRot13List(
    join(import.meta.dirname, '../../data/excluded-languages.rot13.txt'),
  );

  it('holds only words of four or five plain letters', () => {
    expect(words.filter((word) => !/^[a-z]{4,5}$/.test(word)).length).toBe(0);
    expect(words.length).toBeGreaterThan(5000);
  });

  it('is sorted, with each word once', () => {
    expect(words.join('\n') === [...new Set(words)].sort().join('\n')).toBe(true);
  });

  it('has nothing left to remove', () => {
    // An empty list would make this pass for the wrong reason.
    expect(excludedLanguages.length).toBeGreaterThan(500);
    const isAllowed = createWordFilter(
      blockedTerms(),
      [...excludedWords(), ...excludedLanguages],
      readOrdinaryWords(),
    );
    expect(words.filter((word) => !isAllowed(word)).length).toBe(0);
  });
});
