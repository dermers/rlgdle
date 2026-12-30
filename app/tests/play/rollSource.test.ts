import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHostRollSource } from '../../src/play/rollSource';
import { PlayError } from '../../src/play/types';
import { scored } from './helpers';

vi.mock('../../src/game', async () => (await import('./helpers')).fakeGame());
afterEach(() => vi.useRealTimers());

const DATE = 'Wed, 30 Dec 2026 23:59:58 GMT';

function answering(headers: Record<string, string>, status = 200) {
  return vi.fn<typeof fetch>(async () => new Response(null, { status, headers }));
}

describe('time', () => {
  it("reads the host's date", async () => {
    const time = await createHostRollSource({ fetch: answering({ date: DATE }) }).time();
    expect(time).toEqual({ day: '2026-12-30', nowMs: Date.UTC(2026, 11, 30, 23, 59, 58) });
  });

  it('ignores the device clock', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2027, 11, 31) });
    expect((await createHostRollSource({ fetch: answering({ date: DATE }) }).time()).day).toBe('2026-12-30');
  });

  it('asks the site itself, avoiding every cache', async () => {
    const fetch = answering({ date: DATE });
    const source = createHostRollSource({ fetch });
    await source.time();
    await source.time();
    const urls = fetch.mock.calls.map(([url]) => String(url));
    for (const url of urls) expect(url.startsWith(`${import.meta.env.BASE_URL}?`)).toBe(true);
    expect(new Set(urls).size).toBe(2);
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({ method: 'HEAD', cache: 'no-store' });
  });

  it.each([
    ['the request fails', vi.fn<typeof fetch>(async () => Promise.reject(new TypeError('Failed to fetch')))],
    ['there is no Date header', answering({})],
    ['the date is invalid', answering({ date: 'yesterday-ish' })],
    ['the host reports an error', answering({ date: DATE }, 503)],
  ])('is offline when %s', async (_reason, fetch) => {
    const error = await createHostRollSource({ fetch }).time().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PlayError);
    expect(error).toMatchObject({ code: 'offline' });
  });

  it('gives up on a host that never answers', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
        }),
    );
    await expect(createHostRollSource({ fetch, timeoutMs: 5 }).time()).rejects.toMatchObject({ code: 'offline' });
  });
});

describe('roll', () => {
  it('scores the letters it draws', async () => {
    const scoreRoll = vi.fn((letters: string) => scored(letters));
    const source = createHostRollSource({ randomLetters: () => 'LEVEL', scoreRoll });
    expect(await source.roll('2026-12-30')).toEqual(scored('LEVEL'));
    expect(scoreRoll).toHaveBeenCalledExactlyOnceWith('LEVEL');
  });

  it('uses the real game by default', async () => {
    expect((await createHostRollSource().roll('2026-12-30')).letters).toBe('QUEEN');
  });
});
