import type { DayKey } from '../play';

/** Shown to new players, one a day. Big rolls and ordinary ones, so nobody expects QUEEN every time. */
export const EXAMPLE_LETTERS: readonly string[] = [
  'QUEEN',
  'GOBLP',
  'KAZOO',
  'DUKKO',
  'PIGZU',
  'WAFLE',
  'NACHO',
  'PLOMF',
  'HOSUE',
  'VLORP',
];

const DAY_MS = 86_400_000;

export function exampleFor(day: DayKey | undefined): string {
  const count = day === undefined ? 0 : Date.parse(day) / DAY_MS;
  return EXAMPLE_LETTERS[count % EXAMPLE_LETTERS.length]!;
}
