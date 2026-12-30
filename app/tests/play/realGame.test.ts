import { expect, it } from 'vitest';
import { randomLetters, scoreRoll } from '../../src/game';
import { nearestWord } from '../../src/play/nearestWord';
import { createHostRollSource } from '../../src/play/rollSource';
import { createLocalSaveStore } from '../../src/play/saveStore';
import type { RollRecord } from '../../src/play/types';
import { FakeStorage } from './helpers';

/** Repeatable random numbers (mulberry32). */
function seeded(seed: number) {
  return (max: number) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * max);
  };
}

it('keeps 200 really scored rolls exactly as they were', async () => {
  const storage = new FakeStorage();
  const random = seeded(20261230);
  const records: RollRecord[] = [];
  for (let i = 0; i < 200; i++) {
    const day = new Date(Date.UTC(2026, 11, 30 + i)).toISOString().slice(0, 10);
    const record: RollRecord = { ...scoreRoll(randomLetters(random)), day, poem: [] };
    expect(record.badges.length).toBeGreaterThan(0);
    await createLocalSaveStore(storage).commitRoll(record);
    records.push(record);
  }
  const store = createLocalSaveStore(storage);
  expect((await store.load()).rolls).toEqual(records);
  expect(store.recovered).toBe(false);
});

it('rolls real letters by default', async () => {
  const roll = await createHostRollSource().roll('2026-12-30');
  expect(roll.letters).toMatch(/^[A-Z]{5}$/);
  expect(roll).toEqual(scoreRoll(roll.letters));
});

it.each([
  ['QUEEN', 'You spelled QUEEN.', undefined],
  ['QUEEM', 'One slip from QUEEN.', 'One slip from QUEEN'],
  ['PCKSY', 'Two slips from PICKS.', 'Two slips from PICKS'],
])('says how close %s came to a word', (letters, screen, share) => {
  expect(nearestWord({ ...scoreRoll(letters), day: '2026-12-30', poem: [] })).toEqual({ screen, share });
});
