import type { DayKey } from '../../play';

let kept: { day: DayKey; poem: string[] } | undefined;

/** Holds an unsaved poem until the site is closed, so that looking at another page doesn't lose it. */
export function keepDraft(day: DayKey, poem: string[]): void {
  kept = { day, poem };
}

export function keptDraft(day: DayKey): string[] | undefined {
  return kept?.day === day ? kept.poem : undefined;
}

export function dropDraft(): void {
  kept = undefined;
}
