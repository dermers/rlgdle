import { expect, it } from 'vitest';
import { formatCountdown, msUntilNextDay } from '../../src/play/countdown';

it('counts to the next midnight UTC', () => {
  expect(msUntilNextDay(Date.UTC(2026, 11, 30, 18, 51, 2))).toBe((5 * 3600 + 8 * 60 + 58) * 1000);
  expect(msUntilNextDay(Date.UTC(2026, 11, 30, 23, 59, 59, 999))).toBe(1);
  expect(msUntilNextDay(Date.UTC(2026, 11, 31))).toBe(86_400_000);
});

it('formats hours, minutes and seconds', () => {
  expect(formatCountdown((5 * 3600 + 8 * 60 + 58) * 1000)).toBe('5h 08m 58s');
  expect(formatCountdown(86_400_000)).toBe('24h 00m 00s');
});

it('shows zero only once the time is up', () => {
  expect(formatCountdown(1)).toBe('0h 00m 01s');
  expect(formatCountdown(0)).toBe('0h 00m 00s');
  expect(formatCountdown(-5000)).toBe('0h 00m 00s');
});
