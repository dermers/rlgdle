import { describe, expect, it } from 'vitest';
import { BADGES } from '../../src/game';
import { WORD_LISTS } from '../../src/game/badges/wordLists';
import { blockedTerms, excludedWords } from './support';

describe('catalog', () => {
  it('has unique IDs made from the badge names, and unique emoji', () => {
    for (const info of BADGES) {
      expect(info.id).toBe(info.name.toLowerCase().replaceAll(' ', '-'));
    }
    expect(new Set(BADGES.map((info) => info.id)).size).toBe(BADGES.length);
    expect(new Set(BADGES.map((info) => info.emoji)).size).toBe(BADGES.length);
  });

  it('explains each badge in one sentence', () => {
    for (const { id, rule } of BADGES) expect(rule, id).toMatch(/^[A-Z][^.!?]+\.$/);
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
    const blocked = blockedTerms();
    const excluded = new Set(excludedWords());
    const problems = Object.entries(WORD_LISTS).flatMap(([list, entries]) =>
      entries.flatMap((entry, index) => {
        const word = entry.toLowerCase();
        const bad = excluded.has(word) || blocked.some((term) => word.includes(term));
        return bad ? [`${list} ${index}`] : [];
      }),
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
