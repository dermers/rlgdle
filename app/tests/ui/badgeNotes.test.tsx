import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { badgeById, containsBlocked, randomLetters, scoreRoll } from '../../src/game';
import { WORD_LISTS } from '../../src/game/badges/wordLists';
import { BadgeCard } from '../../src/ui/components/BadgeCard';
import { seededRandom } from '../game/shared';

/** The sentence about what each badge found, as the player reads it. */
function notesFor(letters: string): string[] {
  return scoreRoll(letters).badges.flatMap((badge) => {
    const html = renderToStaticMarkup(<BadgeCard badge={badge} letters={letters} isNew={false} />);
    const note = /<p class="badge-note">(.*?)<\/p>/.exec(html)?.[1]?.replace(/<[^>]+>/g, '');
    return note ? [`${badgeById(badge.id)!.name}: ${note}`] : [];
  });
}

it('names each state on its own, never joined across a gap', () => {
  expect(notesFor('CAXNY')).toContain('Road Trip: You found CA and NY.');
  expect(notesFor('XXMIN').filter((note) => note.startsWith('Road Trip'))).toEqual([]);
});

it('never spells a blocked term, whatever two states a roll holds', () => {
  let shown = 0;
  let bad = 0;
  for (const first of WORD_LISTS.states) {
    for (const last of WORD_LISTS.states) {
      const letters = `${first}X${last}`;
      if (containsBlocked(letters)) continue;
      shown += 1;
      // A count only, so a failure can't print one.
      bad += notesFor(letters).filter(containsBlocked).length;
    }
  }
  expect(shown).toBeGreaterThan(2000);
  expect(bad).toBe(0);
}, 60_000);

it('never suggests two words for one roll', () => {
  const random = seededRandom(11);
  for (let i = 0; i < 1500; i += 1) {
    const letters = randomLetters(random);
    const suggested = notesFor(letters).flatMap((note) => /Did you mean (\w+)/.exec(note)?.[1] ?? []);
    expect(new Set(suggested).size, letters).toBeLessThan(2);
  }
}, 60_000);
