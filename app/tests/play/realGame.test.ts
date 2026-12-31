import { expect, it } from 'vitest';
import { randomLetters, scoreRoll } from '../../src/game';
import { nearestWord } from '../../src/play/nearestWord';
import { createHostRollSource } from '../../src/play/rollSource';
import { createLocalSaveStore } from '../../src/play/saveStore';
import type { RollRecord } from '../../src/play/types';
import { seededRandom } from '../game/shared';
import { FakeStorage } from './helpers';

it('keeps 200 really scored rolls exactly as they were', async () => {
  const storage = new FakeStorage();
  const random = seededRandom(20261230);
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
  ['QUEEM', 'One change from QUEEN.', 'One change from QUEEN'],
  ['PCKSY', 'Two changes from PICKS.', 'Two changes from PICKS'],
  ['FUEGO', 'You spelled FUEGO, in Spanish.', 'Spells a word in Spanish'],
])('says how close %s came to a word', (letters, screen, share) => {
  const nearest = nearestWord({ ...scoreRoll(letters), day: '2026-12-30', poem: [] });
  expect([nearest.screen, nearest.share]).toEqual([screen, share]);
});
