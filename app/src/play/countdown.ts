const SECOND = 1000;
const DAY = 86_400 * SECOND;

/** `nowMs` must come from the host, not the device clock. */
export function msUntilNextDay(nowMs: number): number {
  return DAY - (nowMs % DAY);
}

/** Rounds up, so it reads zero only once the time is really up. */
export function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / SECOND));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${Math.floor(seconds / 3600)}h ${pad(Math.floor(seconds / 60) % 60)}m ${pad(seconds % 60)}s`;
}
