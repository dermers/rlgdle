import { beforeEach, expect, it, vi } from 'vitest';
import { savePoem } from '../../src/play/savePoem';
import { createLocalSaveStore } from '../../src/play/saveStore';
import { DayOverError, PlayError, type SaveStore } from '../../src/play/types';
import { FakeStorage, fakeSource, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

const DAY = '2026-12-30';
let store: SaveStore;
beforeEach(async () => {
  store = createLocalSaveStore(new FakeStorage());
  await store.commitRoll(record(DAY));
});
const kept = async () => (await store.load()).rolls.at(-1)?.poem;

it('saves while it is still the day of the roll', async () => {
  await savePoem(fakeSource(DAY), store, DAY, ['the', 'queen']);
  expect(await kept()).toEqual(['the', 'queen']);
});

it('refuses once the next day has begun', async () => {
  await expect(savePoem(fakeSource('2026-12-31'), store, DAY, ['the'])).rejects.toThrow(DayOverError);
  expect(await kept()).toEqual([]);
});

it('allows it if the host has gone back to an earlier day', async () => {
  await savePoem(fakeSource('2026-12-29'), store, DAY, ['the']);
  expect(await kept()).toEqual(['the']);
});

it('refuses while the day cannot be checked', async () => {
  const source = fakeSource(DAY);
  vi.spyOn(source, 'time').mockRejectedValue(new PlayError('offline'));
  await expect(savePoem(source, store, DAY, ['the'])).rejects.toMatchObject({ code: 'offline' });
  expect(await kept()).toEqual([]);
});
