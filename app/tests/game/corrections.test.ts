import { beforeAll, describe, expect, it } from 'vitest';
import { createEditTables, markEverydayWords, tableCorrections } from '../../scripts/edit-tables';
import { createSearchCorrections } from '../../src/game/corrections';
import { forEachEdit } from '../../src/game/edits';
import { neighborKeys } from '../../src/game/keyboard';
import { ALPHABET, decode, encode, toNumbers } from '../../src/game/letters';
import { badge, dictionary, ep, ids, seededRandom } from './support';

/** A plain string version of the edit rule, to check the numeric one against. */
function editsOf(word: string): Set<string> {
  const found = new Set<string>();
  for (let at = 0; at <= word.length; at++) {
    const before = word.slice(0, at);
    const after = word.slice(at);
    if (after) found.add(before + after.slice(1));
    if (after.length > 1) found.add(before + after[1] + after[0] + after.slice(2));
    for (const letter of ALPHABET) {
      if (after) found.add(before + letter + after.slice(1));
      found.add(before + letter + after);
    }
  }
  found.delete(word);
  return found;
}

const numericEditsOf = (word: string) => {
  const found = new Set<string>();
  forEachEdit(encode(toNumbers(word)), word.length, 3, 7, (code, length) => {
    found.add(decode(code, length));
  });
  found.delete(word);
  return found;
};

describe('edits', () => {
  it.each(['QUEEN', 'AAAAA', 'ZZZZ', 'ABBA', 'LETTER'])('finds every edit of %s', (word) => {
    expect(numericEditsOf(word)).toEqual(editsOf(word));
  });
});

describe('neighboring keys', () => {
  const touching = (key: string) =>
    neighborKeys(ALPHABET.indexOf(key)).map((near) => ALPHABET[near]).sort().join('');

  it.each([
    ['A', 'QSWZ'],
    ['S', 'ADEWXZ'],
    ['P', 'LO'],
    ['Z', 'ASX'],
    ['M', 'JKN'],
    ['G', 'BFHTVY'],
    ['Q', 'AW'],
  ])('%s touches %s', (key, near) => {
    expect(touching(key)).toBe(near);
  });

  it('is symmetric', () => {
    for (let key = 0; key < 26; key++) {
      for (const near of neighborKeys(key)) expect(neighborKeys(near)).toContain(key);
    }
  });
});

describe('typos', () => {
  it('gives only the closest of Real Word, Typo and Autocorrect', () => {
    expect(ids('QUEEN')).not.toContain('typo');
    expect(ids('QUEEM')).not.toContain('autocorrect');
  });

  it('picks the most common word, then the first alphabetically', () => {
    // THERE, THESE and THEME are all one edit away; THERE and THESE are both most common.
    expect(badge('THEQE', 'typo')?.word).toBe('there');
  });

  it('is worth more the closer the roll is', () => {
    expect(ep('real-word')).toBeGreaterThan(ep('typo') + ep('fat-finger') + ep('swapped'));
    expect(ep('typo')).toBeGreaterThan(ep('autocorrect'));
  });
});

describe('build tables', () => {
  const tables = createEditTables();
  beforeAll(() => markEverydayWords(tables, dictionary, 0, 1), 60_000);

  it('agree with the search the site uses', () => {
    const search = createSearchCorrections(dictionary);
    const table = tableCorrections(tables);
    const random = seededRandom(7);
    for (let i = 0; i < 2000; i++) {
      const code = random(26 ** 5);
      const roll = decode(code, 5);
      for (const kind of ['typo', 'autocorrect', 'fat-finger', 'swapped'] as const) {
        expect(search.has(kind, code), `${kind} for ${roll}`).toBe(table.has(kind, code));
      }
      const four = random(26 ** 4);
      expect(search.has('near-miss', four), `near-miss for ${decode(four, 4)}`).toBe(
        table.has('near-miss', four),
      );
    }
  }, 60_000);
});
