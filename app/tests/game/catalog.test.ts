import { describe, expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { createWordFilter } from '../../scripts/word-filter';
import { BADGES } from '../../src/game';
import { CATALOG } from '../../src/game/badges';
import { defineBadges } from '../../src/game/badges/definition';
import { WORD_LISTS } from '../../src/game/badges/wordLists';
import { describeBadge } from '../../src/game/score';
import { blockedTerms, excludedWords } from './support';

describe('catalog', () => {
  it('has unique IDs, names and emoji', () => {
    for (const key of ['id', 'name', 'emoji'] as const) {
      expect(new Set(BADGES.map((info) => info[key])).size, key).toBe(BADGES.length);
    }
  });

  it('makes an ID from the name unless the badge has a fixed one', () => {
    const plain = { emoji: '👑', rule: 'A rule.', poem: 'one two three', test: () => true };
    const [named, renamed] = defineBadges('words', [
      { ...plain, name: 'Real Word' },
      { ...plain, name: 'Proper Word', id: 'real-word' },
    ]);
    expect(named?.id).toBe('real-word');
    expect(renamed).toMatchObject({ id: 'real-word', name: 'Proper Word' });
  });

  it('explains each badge in one or two short sentences', () => {
    for (const { id, rule } of BADGES) {
      expect(rule, id).toMatch(/^[A-Z][^.!?]+\.( [A-Z][^.!?]+\.)?$/);
      expect(rule, id).not.toContain("'");
    }
  });

  it('says so when a badge has no odds yet', () => {
    const [badge] = CATALOG;
    expect(() => describeBadge(badge!, { allowed: 100, counts: {} })).toThrow(
      'No odds for "real-word". Run "npm run data".',
    );
    expect(describeBadge(badge!, { allowed: 100, counts: { 'real-word': 2 } })).toMatchObject({
      ep: 5000,
      probability: 0.02,
      tier: 'uncommon',
    });
  });

  it('never talks about cheating or how the site works', () => {
    // The browser tests look for the same words on every page.
    const forbidden = /localStorage|server|private window|cheat|lock/i;
    const problems = BADGES.filter(({ name, rule, poemWords }) =>
      forbidden.test([name, rule, ...poemWords].join(' ')),
    );
    expect(problems.map((info) => info.id)).toEqual([]);
  });

  it('gives each badge three to six different lowercase poem words', () => {
    for (const { id, poemWords } of BADGES) {
      expect(poemWords.length, id).toBeGreaterThanOrEqual(3);
      expect(poemWords.length, id).toBeLessThanOrEqual(6);
      expect(new Set(poemWords).size, id).toBe(poemWords.length);
      for (const word of poemWords) expect(word, id).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });

  it('gives each letter badge at least two poem words starting with its letter', () => {
    BADGES.filter((info) => info.group === 'letters').forEach((info, index) => {
      const letter = String.fromCharCode(97 + index);
      expect(info.poemWords[0]).toBe(info.id);
      expect(
        info.poemWords.slice(1).filter((word) => word.startsWith(letter)).length,
        info.id,
      ).toBeGreaterThanOrEqual(2);
    });
  });

  it('keeps blocked terms and excluded words out of the lists badges look for', () => {
    const isAllowed = createWordFilter(blockedTerms(), excludedWords(), readOrdinaryWords());
    const problems = Object.entries(WORD_LISTS).flatMap(([list, entries]) =>
      entries.flatMap((entry, index) => (isAllowed(entry.toLowerCase()) ? [] : [`${list} ${index}`])),
    );
    expect(problems).toEqual([]);
  });

  it('has lists of different entries that fit in a roll', () => {
    for (const [name, entries] of Object.entries(WORD_LISTS)) {
      expect(new Set(entries).size, name).toBe(entries.length);
      for (const entry of entries) expect(entry, name).toMatch(/^[A-Z]{2,5}$/);
    }
  });

  it('has all 50 states, and plenty of animals and foods', () => {
    expect(WORD_LISTS.states).toHaveLength(50);
    expect(WORD_LISTS.animals.length).toBeGreaterThanOrEqual(25);
    expect(WORD_LISTS.foods.length).toBeGreaterThanOrEqual(25);
  });

  it('keeps birds, bugs and sea life out of the four-legged animals', () => {
    const { animals, birds, bugs, seaLife } = WORD_LISTS;
    expect(animals.filter((animal) => [...birds, ...bugs, ...seaLife].includes(animal))).toEqual([]);
  });

  it('keeps blocked terms and excluded words out of names and poem words', () => {
    const blocked = blockedTerms();
    const excluded = new Set(excludedWords());
    const problems = BADGES.filter(({ name, poemWords }) =>
      [...name.toLowerCase().split(/[ -]/), ...poemWords].some(
        (word) => excluded.has(word) || blocked.some((term) => word.includes(term)),
      ),
    );
    expect(problems.map((info) => info.id)).toEqual([]);
  });
});
