import { expect, it, vi } from 'vitest';
import { shareText } from '../../src/play/shareText';
import { earned, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

const top = [earned('real-word', 137_580, 'queen'), earned('double-letter', 667), earned('echo', 556)];
const more = ['a', 'b', 'c', 'd', 'e'].map((id) => earned(id, 1));

it("matches the spec's example exactly", () => {
  const roll = record(undefined, { badges: [...top, ...more], poem: ['the', 'queen', 'is', 'not', 'in'] });
  expect(shareText(roll)).toBe(`RLGdl 🎲 QUEEN

🟥 MYTHIC • Top 0.30%

🟪 👑 Real Word
⬜ 👯 Double Letter
⬜ 🔊 Echo
+5 more

"the queen is not in"

141,087 EP
https://rlgdl.com/`);
});

it('leaves out the poem and "more" lines when there is nothing to say', () => {
  expect(shareText(record(undefined, { badges: top }))).toBe(`RLGdl 🎲 QUEEN

🟥 MYTHIC • Top 0.30%

🟪 👑 Real Word
⬜ 👯 Double Letter
⬜ 🔊 Echo

141,087 EP
https://rlgdl.com/`);
});

it('says "Bottom" for the lower half', () => {
  const roll = record(undefined, { tier: 'scrap', percentile: { side: 'bottom', percent: '0.9' } });
  expect(shareText(roll)).toContain('⬛ SCRAP • Bottom 0.9%');
});

const nearMiss = record(undefined, {
  letters: 'PCKSY',
  tier: 'common',
  percentile: { side: 'bottom', percent: '28' },
  badges: [earned('autocorrect', 200, 'picks')],
  words: [],
});

it('says how close the letters came to a word, right under the tier', () => {
  expect(shareText(nearMiss)).toContain('⬜ COMMON • Bottom 28%\nTwo changes from PICKS\n\n');
});

it('says which language the letters spell a word in', () => {
  const roll = record(undefined, { letters: 'FUEGO', badges: [earned('fiesta', 111_463, 'fuego')] });
  expect(shareText(roll)).toContain('Top 0.30%\nSpells a word in Spanish\n\n');
});

it('gives a word in several languages one line, and counts the other badges', () => {
  const badges = [earned('fiesta', 900, 'morde'), earned('sehr-gut', 800, 'morde'), earned('por-favor', 700, 'mord'), ...top.slice(1)];
  expect(shareText(record(undefined, { badges }))).toContain('🪅 Fiesta\n⬜ 🌮 Por Favor\n⬜ 👯 Double Letter\n+2 more');
});

it('leads with other badges, however much the letter badges are worth', () => {
  const badges = [earned('quebec', 5000), earned('uniform', 4000), ...top];
  expect(shareText(record(undefined, { badges }))).toContain(
    '🟪 👑 Real Word\n⬜ 👯 Double Letter\n⬜ 🔊 Echo\n+2 more',
  );
});

it('fills up with letter badges when there is nothing else', () => {
  const badges = [earned('quebec', 563), earned('uniform', 562), earned('echo', 5)];
  expect(shareText(record(undefined, { badges }))).toContain('⬜ 🔊 Echo\n⬜ ⚜️ Quebec\n⬜ 👔 Uniform\n\n');
});

it("takes a badge's tier from what it was worth on the day", () => {
  const badges = [earned('echo', 2000)];
  expect(shareText(record(undefined, { badges }))).toContain('🟩 🔊 Echo');
});

it('counts a badge that no longer exists instead of naming it', () => {
  const text = shareText(record(undefined, { badges: [earned('retired', 999), ...top] }));
  expect(text).toContain('🟪 👑 Real Word\n⬜ 👯 Double Letter\n⬜ 🔊 Echo\n+1 more');
});
