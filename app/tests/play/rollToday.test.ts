import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHostRollSource } from '../../src/play/rollSource';
import { rollToday } from '../../src/play/rollToday';
import { createLocalSaveStore } from '../../src/play/saveStore';
import type { RollSource } from '../../src/play/types';
import { FakeStorage, fakeLocks, fakeSource, record, scored } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

let storage: FakeStorage;
beforeEach(() => {
  storage = new FakeStorage();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const savedRolls = async () => (await createLocalSaveStore(storage).load()).rolls;

/** Two separate copies of the code over one storage, as in two tabs. */
async function openTabs() {
  const tabs = [];
  for (let i = 0; i < 2; i++) {
    vi.resetModules();
    const play = await import('../../src/play');
    tabs.push((source: RollSource) => play.rollToday(source, play.createLocalSaveStore(storage)));
  }
  return tabs;
}

describe.each([
  ['with Web Locks', () => ({ locks: fakeLocks() })],
  ['without Web Locks', () => ({})],
  ['with Web Locks that refuse', () => ({ locks: { request: () => Promise.reject(new DOMException('no', 'SecurityError')) } })],
])('%s', (_name, navigator) => {
  beforeEach(() => vi.stubGlobal('navigator', navigator()));

  it('keeps one roll when called twice at once', async () => {
    const source = fakeSource();
    const [a, b] = await Promise.all([
      rollToday(source, createLocalSaveStore(storage)),
      rollToday(source, createLocalSaveStore(storage)),
    ]);
    expect(source.rollCount).toBe(1);
    expect(b.record).toEqual(a.record);
    expect([a.fresh, b.fresh]).toEqual([true, false]);
    expect(await savedRolls()).toEqual([a.record]);
  });

  it('can try again after a failure', async () => {
    const source = fakeSource();
    vi.spyOn(source, 'time').mockRejectedValueOnce(new Error('first try'));
    await expect(rollToday(source, createLocalSaveStore(storage))).rejects.toThrow('first try');
    expect((await rollToday(source, createLocalSaveStore(storage))).fresh).toBe(true);
  });
});

it('keeps one roll when two tabs roll at once', async () => {
  vi.stubGlobal('navigator', { locks: fakeLocks() });
  const source = fakeSource();
  const results = await Promise.all((await openTabs()).map((roll) => roll(source)));
  expect(source.rollCount).toBe(1);
  expect(results[1]?.record).toEqual(results[0]?.record);
});

it('shows the kept roll in both tabs when Web Locks are missing', async () => {
  vi.stubGlobal('navigator', {});
  const source = fakeSource();
  const results = await Promise.all((await openTabs()).map((roll) => roll(source)));
  expect(source.rollCount).toBe(2); // both drew letters, but only one roll was kept
  expect(results.map((r) => r.fresh).sort()).toEqual([false, true]);
  expect(results[1]?.record).toEqual(results[0]?.record);
  expect(await savedRolls()).toEqual([results[0]?.record]);
});

it('gives no roll when the scored roll could not be loaded again', async () => {
  const store = createLocalSaveStore(storage);
  await store.commitRoll(record('2026-12-29'));
  const source = fakeSource();
  vi.spyOn(source, 'roll').mockResolvedValue(scored('QUEEN', { ep: NaN }));
  await expect(rollToday(source, store)).rejects.toMatchObject({ code: 'storage' });
  expect((await savedRolls()).map((r) => r.day)).toEqual(['2026-12-29']);
});

it('returns the finished record, ready to save', async () => {
  const { record: rolled, fresh } = await rollToday(fakeSource(), createLocalSaveStore(storage));
  expect(fresh).toBe(true);
  expect(rolled).toEqual({ ...scored('QUEEN'), day: '2026-12-30', poem: [] });
});

it.each(['2026-12-30', '2027-06-01'])('shows a roll already saved for %s', async (day) => {
  const store = createLocalSaveStore(storage);
  const kept = record(day, { letters: 'LEVEL', poem: ['the'] });
  await store.commitRoll(kept);
  const source = fakeSource('2026-12-30');
  expect(await rollToday(source, store)).toEqual({ record: kept, fresh: false });
  expect(source.rollCount).toBe(0);
});

it('rolls again the next day', async () => {
  const store = createLocalSaveStore(storage);
  const source = fakeSource('2026-12-30');
  await rollToday(source, store);
  source.day = '2026-12-31';
  expect((await rollToday(source, store)).fresh).toBe(true);
  expect((await savedRolls()).map((r) => r.day)).toEqual(['2026-12-30', '2026-12-31']);
});

it('checks the time, then the save, then rolls, then saves', async () => {
  const steps: string[] = [];
  const locks = fakeLocks();
  vi.stubGlobal('navigator', {
    locks: {
      request: (name: string, run: () => Promise<unknown>) =>
        locks.request(name, async () => {
          steps.push('lock');
          const result = await run();
          steps.push('unlock');
          return result;
        }),
    },
  });
  const source = fakeSource();
  const store = createLocalSaveStore(storage);
  for (const [name, target] of [['time', source], ['load', store], ['roll', source], ['commitRoll', store]] as const) {
    const methods = target as unknown as Record<string, (...args: unknown[]) => unknown>;
    const original = methods[name]!.bind(target);
    methods[name] = (...args) => {
      steps.push(name);
      return original(...args);
    };
  }
  await rollToday(source, store);
  expect(steps).toEqual(['lock', 'time', 'load', 'roll', 'commitRoll', 'unlock']);
});

it('is not fooled by the device clock', async () => {
  const fetch = async () => new Response(null, { headers: { date: 'Wed, 30 Dec 2026 12:00:00 GMT' } });
  const source = createHostRollSource({ fetch });
  const store = createLocalSaveStore(storage);
  const first = await rollToday(source, store);
  vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2027, 11, 30) });
  expect(await rollToday(source, store)).toEqual({ record: first.record, fresh: false });
  expect(first.record.day).toBe('2026-12-30');
});

it('saves nothing when the host cannot be reached', async () => {
  const source = createHostRollSource({ fetch: () => Promise.reject(new TypeError('offline')) });
  await expect(rollToday(source, createLocalSaveStore(storage))).rejects.toMatchObject({ code: 'offline' });
  expect(storage.length).toBe(0);
});

it.each([
  ['throws', () => { throw new DOMException('full', 'QuotaExceededError'); }],
  ['is ignored', () => undefined],
])('gives no roll when saving %s', async (_name, setItem) => {
  vi.spyOn(storage, 'setItem').mockImplementation(setItem);
  await expect(rollToday(fakeSource(), createLocalSaveStore(storage))).rejects.toMatchObject({ code: 'storage' });
});

it('gives no roll when the save reads back damaged', async () => {
  const setItem = storage.setItem.bind(storage);
  vi.spyOn(storage, 'setItem').mockImplementation((key, value) => setItem(key, value.slice(0, 40)));
  await expect(rollToday(fakeSource(), createLocalSaveStore(storage))).rejects.toMatchObject({ code: 'storage' });
});

describe('asking to keep the data', () => {
  it('asks once, after a new roll only', async () => {
    const persist = vi.fn(async () => {
      expect(storage.length).toBe(1);
      return true;
    });
    vi.stubGlobal('navigator', { storage: { persist } });
    const store = createLocalSaveStore(storage);
    await rollToday(fakeSource(), store);
    await rollToday(fakeSource(), store);
    expect(persist).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['refuses', () => Promise.reject(new Error('no'))],
    ['throws', () => { throw new Error('no'); }],
    ['never answers', () => new Promise<boolean>(() => undefined)],
  ])('still gives the roll when the request %s', async (_name, persist) => {
    vi.stubGlobal('navigator', { storage: { persist } });
    expect((await rollToday(fakeSource(), createLocalSaveStore(storage))).fresh).toBe(true);
  });
});
