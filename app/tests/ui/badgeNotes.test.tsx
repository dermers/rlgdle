import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { badgeById, containsBlocked, randomLetters, scoreRoll } from '../../src/game';
import { WORD_LISTS } from '../../src/game/badges/wordLists';
import { litPieces } from '../../src/ui/result';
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

it.each([
  ['ARZBE', 'Best Play: Your best play is ZEBRA, for 16 points.'],
  ['GDKKN', 'Wrong Number: On an old phone, that’s HELLO.'],
  ['BQQMF', 'Secret Decoder: Shifted 1 step, it’s APPLE.'],
  ['CRRNG', 'Secret Decoder: Shifted 2 steps, it’s APPLE.'],
  ['CXAXT', 'Leapfrog: Every other letter spells CAT.'],
  ['HOLAX', 'Por Favor: You found HOLA.'],
  ['FUEGO', 'Fiesta: You found FUEGO.'],
])('says what it found in %s', (letters, note) => {
  expect(notesFor(letters)).toContain(note);
});

it('has no note when Wrong Number has no word to name', () => {
  const badge = { id: 'wrong-number', ep: 1, tiles: [0, 1, 2, 3, 4] };
  const html = renderToStaticMarkup(<BadgeCard badge={badge} letters="GDKKN" isNew={false} />);
  expect(html).not.toContain('badge-note');
});

it('names each state on its own, never joined across a gap', () => {
  expect(notesFor('CAXNY')).toContain('Road Trip: You found CA and NY.');
  expect(notesFor('XXMIN').filter((note) => note.startsWith('Road Trip'))).toEqual([]);
});

it('never spells a blocked term, whatever two states a roll holds', () => {
  // An ordinary word like SPICE may be suggested, but only whole.
  const ordinary = new RegExp(`\\b(${readOrdinaryWords().join('|')})\\b`, 'gi');
  let shown = 0;
  let bad = 0;
  for (const first of WORD_LISTS.states) {
    for (const last of WORD_LISTS.states) {
      const letters = `${first}X${last}`;
      if (containsBlocked(letters)) continue;
      shown += 1;
      // A count only, so a failure can't print one.
      bad += notesFor(letters).filter((note) => containsBlocked(note.replace(ordinary, ''))).length;
    }
  }
  expect(shown).toBeGreaterThan(2000);
  expect(bad).toBe(0);
}, 60_000);

it('never picks a blocked term out of an ordinary word', () => {
  for (const word of readOrdinaryWords()) {
    const letters = word.toUpperCase();
    const { badges } = scoreRoll(letters);
    expect(badges.some(({ id }) => id === 'real-word')).toBe(true);
    for (const badge of badges) {
      const html = renderToStaticMarkup(<BadgeCard badge={badge} letters={letters} isNew={false} />);
      const lit = [...html.matchAll(/class="tile"([^>]*)>/g)].flatMap(([, attributes], i) => (attributes!.includes('dim') ? [] : [i]));
      expect(litPieces(letters, lit).filter((piece) => piece !== letters && containsBlocked(piece)).length, `${letters} ${badge.id}`).toBe(0);
    }
    expect(notesFor(letters).filter((note) => containsBlocked(note.replace(letters, '')))).toEqual([]);
  }
});

it('never suggests two words for one roll', () => {
  const random = seededRandom(11);
  for (let i = 0; i < 1500; i += 1) {
    const letters = randomLetters(random);
    const suggested = notesFor(letters).flatMap((note) => /Did you mean (\w+)/.exec(note)?.[1] ?? []);
    expect(new Set(suggested).size, letters).toBeLessThan(2);
  }
}, 60_000);
