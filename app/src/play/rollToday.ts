import { withPlayLock } from './playLock';
import type { RollRecord, RollSource, SaveStore } from './types';

/**
 * Today's roll: the saved one if there is one, otherwise a new one that is already saved.
 *
 * The order is what prevents rerolls. The save is read only after taking the lock and hearing back
 * from the host, so it includes anything another tab has just rolled.
 */
export function rollToday(source: RollSource, store: SaveStore): Promise<{ record: RollRecord; fresh: boolean }> {
  return withPlayLock(async () => {
    const { day } = await source.time();
    const latest = (await store.load()).rolls.at(-1);
    if (latest && latest.day >= day) return { record: latest, fresh: false };

    const record: RollRecord = { ...(await source.roll(day)), day, poem: [] };
    await store.commitRoll(record);
    askToKeepData();
    return { record, fresh: true };
  });
}

/** Asks the browser not to clear the save on its own. Never delays or fails the roll. */
function askToKeepData(): void {
  try {
    navigator.storage.persist().catch(() => undefined);
  } catch {
    // Not supported here.
  }
}
