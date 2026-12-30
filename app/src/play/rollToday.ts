import { withPlayLock } from './playLock';
import { PlayError, type DayKey, type RollRecord, type RollSource, type SaveStore } from './types';

/**
 * Today's roll: the saved one if there is one, otherwise a new one that is already saved.
 *
 * The order is what prevents rerolls. The save is read only after taking the lock and hearing back
 * from the host, so it includes anything another tab has just rolled.
 */
export function rollToday(source: RollSource, store: SaveStore): Promise<{ record: RollRecord; fresh: boolean }> {
  return withPlayLock(async () => {
    const { day } = await source.time();
    const kept = await keptRoll(store, day);
    if (kept) return { record: kept, fresh: false };

    const record: RollRecord = { ...(await source.roll(day)), day, poem: [] };
    try {
      await store.commitRoll(record);
    } catch (error) {
      // Without Web Locks another tab can get its roll in first. That one counts, so show it.
      const other = error instanceof PlayError && error.code === 'storage' && (await keptRoll(store, day));
      if (other) return { record: other, fresh: false };
      throw error;
    }
    askToKeepData();
    return { record, fresh: true };
  });
}

/** The saved roll for this day, or for a later one if the host's date has gone backwards. */
async function keptRoll(store: SaveStore, day: DayKey): Promise<RollRecord | undefined> {
  const latest = (await store.load()).rolls.at(-1);
  return latest && latest.day >= day ? latest : undefined;
}

/** Asks the browser not to clear the save on its own. Never delays or fails the roll. */
function askToKeepData(): void {
  try {
    navigator.storage.persist().catch(() => undefined);
  } catch {
    // Not supported here.
  }
}
