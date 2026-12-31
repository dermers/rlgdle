import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { readOrdinaryWords } from '../../scripts/dictionary-data';
import { badgeById, containsBlocked, randomLetters, scoreRoll, type EarnedBadge } from '../../src/game';
import { WORD_LISTS } from '../../src/game/badges/wordLists';
import { litPieces } from '../../src/ui/result';
import { BadgeCard } from '../../src/ui/components/BadgeCard';
import { seededRandom } from '../game/shared';
import { blockedTerms } from '../game/support';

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
  ['BQQMF', 'Secret Decoder: Shifted 1 step back, it’s APPLE.'],
  ['GDKKN', 'Secret Decoder: Shifted 1 step forward, it’s HELLO.'],
  ['NCCYR', 'Secret Decoder: Shifted 13 steps, it’s APPLE.'],
  ['CRRNG', 'Secret Decoder: Shifted 2 steps back, it’s APPLE.'],
  ['CXAXT', 'Stepping Stones: Every other letter spells CAT.'],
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

it('marks a word from another language, so that a screen reader can say it', () => {
  const strong = (letters: string, id: string) => {
    const badge = scoreRoll(letters).badges.find((earned) => earned.id === id)!;
    return /<strong[^>]*>/.exec(renderToStaticMarkup(<BadgeCard badge={badge} letters={letters} isNew={false} />))?.[0];
  };
  expect(strong('FUEGO', 'fiesta')).toBe('<strong lang="es">');
  expect(strong('FLEUR', 'magnifique')).toBe('<strong lang="fr">');
  expect(strong('HOLAX', 'por-favor')).toBe('<strong lang="es">');
  expect(strong('ARZBE', 'best-play')).toBe('<strong>');
});

/** Letters left standing together by a card: the lit ones, the dimmed ones, and the lit ones read out in a row. */
function lettersPickedOut(letters: string, badge: EarnedBadge): string[] {
  const html = renderToStaticMarkup(<BadgeCard badge={badge} letters={letters} isNew={false} />);
  const states = [...html.matchAll(/class="tile"([^>]*)>/g)].map(([, attributes]) => attributes!.includes('dim'));
  const where = (dim: boolean) => states.flatMap((state, i) => (state === dim ? [i] : []));
  const lit = where(false);
  return [...litPieces(letters, lit), ...litPieces(letters, where(true)), lit.map((i) => letters[i]).join('')];
}

it('never lights letters that make a blocked term once the dim ones are skipped', () => {
  let gaps = 0;
  let bad = 0;
  for (const term of blockedTerms().filter(({ length }) => length === 4)) {
    for (let gap = 1; gap < 4; gap += 1) {
      const letters = `${term.slice(0, gap)}x${term.slice(gap)}`.toUpperCase();
      if (containsBlocked(letters)) continue;
      gaps += 1;
      // A count only, so a failure can't print one.
      bad += scoreRoll(letters).badges.filter((badge) => lettersPickedOut(letters, badge).some((piece) => piece !== letters && containsBlocked(piece))).length;
    }
  }
  expect(gaps).toBeGreaterThan(100);
  expect(bad).toBe(0);
}, 60_000);

it('never picks a blocked term out of an ordinary word', () => {
  for (const word of readOrdinaryWords()) {
    const letters = word.toUpperCase();
    const { badges } = scoreRoll(letters);
    expect(badges.some(({ id }) => id === 'real-word')).toBe(true);
    for (const badge of badges) {
      const bad = lettersPickedOut(letters, badge).filter((piece) => piece !== letters && containsBlocked(piece));
      expect(bad.length, `${letters} ${badge.id}`).toBe(0);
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
