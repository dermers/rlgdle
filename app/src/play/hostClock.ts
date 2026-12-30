import { PlayError, type HostTime } from './types';

export interface HostClockDeps {
  fetch?: typeof fetch;
  /** Page on this site to ask. */
  url?: string;
  timeoutMs?: number;
}

/** The time according to the site's host. The device clock is never used, because players can change it. */
export async function readHostTime(deps: HostClockDeps = {}): Promise<HostTime> {
  const { url = import.meta.env.BASE_URL, timeoutMs = 8000 } = deps;
  const request = deps.fetch ?? fetch;
  let header: string | null;
  try {
    const response = await request(`${url}?t=${Math.random().toString(36).slice(2)}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    header = response.ok ? response.headers.get('date') : null;
  } catch {
    throw new PlayError('offline');
  }
  const nowMs = Date.parse(header ?? '');
  if (Number.isNaN(nowMs)) throw new PlayError('offline');
  return { day: new Date(nowMs).toISOString().slice(0, 10), nowMs };
}
