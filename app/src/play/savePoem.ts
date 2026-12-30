import { DayOverError, type DayKey, type RollSource, type SaveStore } from './types';

/**
 * Saves the poem for the roll of `day`, which can change only until the next UTC day begins.
 * Asks the host first, because a page that was asleep or offline may not know the day is over.
 */
export async function savePoem(source: RollSource, store: SaveStore, day: DayKey, poem: string[]): Promise<void> {
  const now = await source.time();
  if (now.day > day) throw new DayOverError();
  await store.setPoem(day, poem);
}
