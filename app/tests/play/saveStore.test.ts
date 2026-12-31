// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLocalSaveStore } from '../../src/play/saveStore';
import { DayOverError } from '../../src/play/types';
import { BLOCKED_SINCE, FakeStorage, earned, fakeLocks, record } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());

const KEY = 'rlgdl.save';
const BACKUP = 'rlgdl.save.unreadable';

let storage: FakeStorage;
beforeEach(() => {
  storage = new FakeStorage();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const put = (value: unknown) => storage.setItem(KEY, typeof value === 'string' ? value : JSON.stringify(value));

describe('load and commitRoll', () => {
  it('starts empty and keeps rolls in order', async () => {
    const store = createLocalSaveStore(storage);
    expect(await store.load()).toEqual({ schema: 1, rolls: [] });
    await store.commitRoll(record('2026-12-29'));
    await store.commitRoll(record('2026-12-30', { badges: [earned('typo', 5, 'queen')] }));
    const { rolls } = await createLocalSaveStore(storage).load();
    expect(rolls.map((r) => r.day)).toEqual(['2026-12-29', '2026-12-30']);
    expect(store.recovered).toBe(false);
  });

  it('loads rolls saved under rulesets 1 and 2 unchanged', async () => {
    const rolls = [
      record('2026-12-29', { rulesetVersion: 1 }),
      record('2026-12-30', { rulesetVersion: 2, badges: [earned('typo', 5, 'queen')], poem: ['queen'] }),
    ];
    const raw = JSON.stringify({ schema: 1, rolls });
    put(raw);
    const store = createLocalSaveStore(storage);
    expect(await store.load()).toEqual({ schema: 1, rolls });
    expect(store.recovered).toBe(false);
    expect(storage.getItem(KEY)).toBe(raw);
  });

  it('hides a word blocked since a roll was saved, and leaves the stored save alone', async () => {
    const badges = [earned('typo', 5, BLOCKED_SINCE)];
    const raw = JSON.stringify({ schema: 1, rolls: [record('2026-12-30', { badges, words: [BLOCKED_SINCE, 'queen'] })] });
    put(raw);
    const { rolls } = await createLocalSaveStore(storage).load();
    expect(rolls[0]!.words).toEqual(['queen']);
    expect(rolls[0]!.badges).toEqual([earned('typo', 5)]);
    expect(storage.getItem(KEY)).toBe(raw);
  });

  it.each(['2026-12-30', '2026-12-29'])('never replaces or goes behind a kept roll (%s)', async (day) => {
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record('2026-12-30'));
    const before = storage.getItem(KEY);
    await expect(store.commitRoll(record(day, { letters: 'LEVEL' }))).rejects.toMatchObject({ code: 'storage' });
    expect(storage.getItem(KEY)).toBe(before);
  });

  it.each([
    ['NaN EP', { ep: NaN }],
    ['infinite EP', { ep: Infinity }],
    ['a badge worth NaN', { badges: [earned('echo', NaN)] }],
    ['the wrong letters', { letters: 'queen' }],
  ])('refuses a record with %s, which could not be loaded again', async (_name, over) => {
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record('2026-12-29'));
    const before = storage.getItem(KEY);
    await expect(store.commitRoll(record('2026-12-30', over))).rejects.toMatchObject({ code: 'storage' });
    expect(storage.getItem(KEY)).toBe(before);
    expect(storage.getItem(BACKUP)).toBeNull();
    expect(store.recovered).toBe(false);
  });

  it('reports storage that refuses to write', async () => {
    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await expect(createLocalSaveStore(storage).commitRoll(record())).rejects.toMatchObject({ code: 'storage' });
  });

  it('reports storage that silently drops the write', async () => {
    vi.spyOn(storage, 'setItem').mockImplementation(() => undefined);
    await expect(createLocalSaveStore(storage).commitRoll(record())).rejects.toMatchObject({ code: 'storage' });
  });

  it('reports storage that is blocked outright, without failing on creation', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });
    const store = createLocalSaveStore();
    await expect(store.load()).rejects.toMatchObject({ code: 'storage' });
    await expect(store.commitRoll(record())).rejects.toMatchObject({ code: 'storage' });
  });
});

describe('unreadable saves', () => {
  const good = record();
  const bad: [string, unknown][] = [
    ['broken JSON', '{"schema":1,"rolls":['],
    ['null', 'null'],
    ['an empty string', ''],
    ['no schema', { rolls: [] }],
    ['an old or odd schema', { schema: 0, rolls: [] }],
    ['rolls that are not a list', { schema: 1, rolls: {} }],
    ['an empty roll', { schema: 1, rolls: [{}] }],
    ['a null roll', { schema: 1, rolls: [null] }],
    ['an impossible day', { schema: 1, rolls: [{ ...good, day: '2026-02-30' }] }],
    ['the wrong number of letters', { schema: 1, rolls: [{ ...good, letters: 'QUEENS' }] }],
    ['EP as text', { schema: 1, rolls: [{ ...good, ep: '10' }] }],
    ['an unknown tier', { schema: 1, rolls: [{ ...good, tier: 'toString' }] }],
    ['a bad percentile', { schema: 1, rolls: [{ ...good, percentile: { side: 'middle', percent: '1' } }] }],
    ['no badges', { schema: 1, rolls: [{ ...good, badges: undefined }] }],
    ['a badge without tiles', { schema: 1, rolls: [{ ...good, badges: [{ id: 'echo', ep: 1 }] }] }],
    ['a tile that does not exist', { schema: 1, rolls: [{ ...good, badges: [{ id: 'echo', ep: 1, tiles: [5] }] }] }],
    ['a badge word that is not text', { schema: 1, rolls: [{ ...good, badges: [{ ...earned('echo'), word: 1 }] }] }],
    ['words that are not text', { schema: 1, rolls: [{ ...good, words: [1] }] }],
    ['no poem', { schema: 1, rolls: [{ ...good, poem: undefined }] }],
    ['two rolls for one day', { schema: 1, rolls: [good, good] }],
    ['rolls out of order', { schema: 1, rolls: [record('2026-12-30'), record('2026-12-29')] }],
  ];

  it.each(bad)('sets aside %s', async (_name, value) => {
    put(value);
    const raw = storage.getItem(KEY);
    const store = createLocalSaveStore(storage);
    expect(await store.load()).toEqual({ schema: 1, rolls: [] });
    expect(store.recovered).toBe(true);
    expect(storage.getItem(BACKUP)).toBe(raw);
  });

  it('can roll again afterwards, and stops saying so once a roll is safely kept', async () => {
    put('nonsense');
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record());
    expect(store.recovered).toBe(false);
    expect((await store.load()).rolls).toHaveLength(1);
    expect(store.recovered).toBe(false);
    expect(storage.getItem(BACKUP)).toBe('nonsense');
  });

  it('never overwrites the first backup', async () => {
    put('first');
    await createLocalSaveStore(storage).load();
    put('second');
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record());
    expect(storage.getItem(BACKUP)).toBe('first');
  });

  it('only reads the save while loading, so it cannot erase a roll from another tab', async () => {
    put('nonsense');
    await createLocalSaveStore(storage).load();
    expect(storage.getItem(KEY)).toBe('nonsense');
  });

  it('starts fresh even if there is no room for the backup', async () => {
    put('nonsense');
    const setItem = storage.setItem.bind(storage);
    vi.spyOn(storage, 'setItem').mockImplementation((key, value) => {
      if (key === BACKUP) throw new DOMException('full', 'QuotaExceededError');
      setItem(key, value);
    });
    const store = createLocalSaveStore(storage);
    expect(await store.load()).toEqual({ schema: 1, rolls: [] });
    expect(store.recovered).toBe(true);
    await store.commitRoll(record());
    expect((await store.load()).rolls).toHaveLength(1);
  });

  it('leaves the unreadable save in place if nothing can be written', async () => {
    put('nonsense');
    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    await expect(createLocalSaveStore(storage).commitRoll(record())).rejects.toMatchObject({ code: 'storage' });
    expect(storage.getItem(KEY)).toBe('nonsense');
  });

  it('leaves a save from a newer version alone', async () => {
    const raw = JSON.stringify({ schema: 2, days: {} });
    put(raw);
    const store = createLocalSaveStore(storage);
    await expect(store.load()).rejects.toMatchObject({ code: 'storage' });
    await expect(store.commitRoll(record())).rejects.toMatchObject({ code: 'storage' });
    await expect(store.setPoem('2026-12-30', [])).rejects.toMatchObject({ code: 'storage' });
    expect(storage.getItem(KEY)).toBe(raw);
    expect(storage.getItem(BACKUP)).toBeNull();
    expect(store.recovered).toBe(false);
  });
});

describe('setPoem', () => {
  const poem = ['the', 'queen', 'is', 'not', 'in', '.'];

  it('saves, replaces and clears the latest poem', async () => {
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record('2026-12-29'));
    await store.commitRoll(record('2026-12-30'));
    await store.setPoem('2026-12-30', poem);
    expect((await store.load()).rolls.map((r) => r.poem)).toEqual([[], poem]);
    await store.setPoem('2026-12-30', []);
    expect((await store.load()).rolls[1]?.poem).toEqual([]);
  });

  it.each([
    ['an older day', '2026-12-29', poem],
    ['a day with no roll', '2026-12-31', poem],
    ['too many words', '2026-12-30', Array<string>(13).fill('the')],
    ['a word outside the bank', '2026-12-30', ['banana']],
    ['a word used too often', '2026-12-30', ['crown', 'crown']],
    ['punctuation at the start', '2026-12-30', [',', 'crown']],
    ['punctuation twice in a row', '2026-12-30', ['crown', '.', '.']],
  ])('refuses %s', async (_name, day, words) => {
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record('2026-12-29'));
    await store.commitRoll(record('2026-12-30'));
    const before = storage.getItem(KEY);
    await expect(store.setPoem(day, words)).rejects.toThrow(day === '2026-12-30' ? RangeError : DayOverError);
    expect(storage.getItem(KEY)).toBe(before);
  });

  it('refuses when there are no rolls', async () => {
    await expect(createLocalSaveStore(storage).setPoem('2026-12-30', [])).rejects.toThrow(DayOverError);
  });

  it('reports a failed write', async () => {
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record());
    vi.spyOn(storage, 'setItem').mockImplementation(() => undefined);
    await expect(store.setPoem('2026-12-30', poem)).rejects.toMatchObject({ code: 'storage' });
  });

  it('loads poems made with words that are no longer offered', async () => {
    const old = record('2026-12-30', { poem: ['queen', 'queen', 'lantern'] });
    put({ schema: 1, rolls: [old] });
    expect((await createLocalSaveStore(storage).load()).rolls).toEqual([old]);
  });

  it('takes the same lock as rolling, so it cannot overwrite a new roll', async () => {
    const locks = fakeLocks();
    vi.stubGlobal('navigator', { locks });
    const store = createLocalSaveStore(storage);
    await store.commitRoll(record('2026-12-29'));
    const rolling = locks.request('other tab', async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      await store.commitRoll(record('2026-12-30'));
    });
    await expect(store.setPoem('2026-12-29', poem)).rejects.toThrow(DayOverError);
    await rolling;
    expect((await store.load()).rolls).toHaveLength(2);
  });
});

describe('subscribe', () => {
  const fire = (init: StorageEventInit) => window.dispatchEvent(new StorageEvent('storage', init));

  it('hears about changes to the save, including a full clear, until unsubscribed', () => {
    const store = createLocalSaveStore();
    const onChange = vi.fn();
    const stop = store.subscribe(onChange);
    fire({ key: KEY, storageArea: localStorage });
    fire({ key: null, storageArea: localStorage });
    expect(onChange).toHaveBeenCalledTimes(2);
    fire({ key: 'theme', storageArea: localStorage });
    fire({ key: KEY, storageArea: sessionStorage });
    expect(onChange).toHaveBeenCalledTimes(2);
    stop();
    fire({ key: KEY, storageArea: localStorage });
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});
