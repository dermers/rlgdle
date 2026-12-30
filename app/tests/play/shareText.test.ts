import { expect, it, vi } from 'vitest';
import { shareText } from '../../src/play/shareText';
import { earned, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

const top = [earned('real-word', 137_580, 'queen'), earned('double-letter', 667), earned('echo', 556)];
const more = ['a', 'b', 'c', 'd', 'e'].map((id) => earned(id, 1));

it("matches the spec's example exactly", () => {
  const roll = record(undefined, { badges: [...top, ...more], poem: ['the', 'queen', 'is', 'not', 'in'] });
  expect(shareText(roll)).toBe(`RLGdle 🎲 QUEEN

🟥 MYTHIC • Top 0.30%

🟪 👑 Real Word
⬜ 👯 Double Letter
⬜ 🔊 Echo
+5 more

"the queen is not in"

141,087 EP
https://dermers.github.io/rlgdle/`);
});

it('leaves out the poem and "more" lines when there is nothing to say', () => {
  expect(shareText(record(undefined, { badges: top }))).toBe(`RLGdle 🎲 QUEEN

🟥 MYTHIC • Top 0.30%

🟪 👑 Real Word
⬜ 👯 Double Letter
⬜ 🔊 Echo

141,087 EP
https://dermers.github.io/rlgdle/`);
});

it('says "Bottom" for the lower half', () => {
  const roll = record(undefined, { tier: 'scrap', percentile: { side: 'bottom', percent: '0.9' } });
  expect(shareText(roll)).toContain('⬛ SCRAP • Bottom 0.9%');
});

it('counts a badge that no longer exists instead of naming it', () => {
  const text = shareText(record(undefined, { badges: [earned('retired', 999), ...top] }));
  expect(text).toContain('🟪 👑 Real Word\n⬜ 👯 Double Letter\n⬜ 🔊 Echo\n+1 more');
});
