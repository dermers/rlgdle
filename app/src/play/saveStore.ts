import { hideBlocked } from './hideBlocked';
import { withPlayLock } from './playLock';
import { isAllowedPoem } from './poem';
import { parseSave } from './saveShape';
import { DayOverError, PlayError, type Save, type SaveStore } from './types';

const SAVE_KEY = 'rlgdl.save';
const BACKUP_KEY = 'rlgdl.save.unreadable';

/** Keeps rolls in this browser's localStorage. */
export function createLocalSaveStore(storage?: Storage): SaveStore {
  let recovered = false;

  /** Looked up on each use, because merely touching localStorage throws when it is blocked. */
  function withStorage<T>(use: (storage: Storage) => T): T {
    try {
      return use(storage ?? window.localStorage);
    } catch {
      throw new PlayError('storage');
    }
  }

  /**
   * Never changes the save itself, even an unreadable one: this runs outside the lock, where
   * another tab may have just written a good roll. The next write replaces it.
   */
  function read(): Save {
    const raw = withStorage((s) => s.getItem(SAVE_KEY));
    recovered = false;
    if (raw === null) return { schema: 1, rolls: [] };

    const parsed = parseSave(raw);
    if (parsed.status === 'ok') return parsed.save;
    if (parsed.status === 'newer') throw new PlayError('storage');

    recovered = true;
    try {
      withStorage((s) => {
        if (s.getItem(BACKUP_KEY) === null) s.setItem(BACKUP_KEY, raw);
      });
    } catch {
      // No room for a second copy. Playing on matters more than keeping text nobody can read.
    }
    return { schema: 1, rolls: [] };
  }

  function write(save: Save): void {
    const text = JSON.stringify(save);
    // Anything that couldn't be loaded again (NaN becomes null, say) must not replace a good save.
    if (parseSave(text).status !== 'ok') throw new PlayError('storage');
    const kept = withStorage((s) => {
      s.setItem(SAVE_KEY, text);
      return s.getItem(SAVE_KEY);
    });
    if (kept !== text) throw new PlayError('storage');
    recovered = false;
  }

  return {
    get recovered() {
      return recovered;
    },

    async load() {
      return hideBlocked(read());
    },

    /** Call this while holding the play lock, as rollToday does. */
    async commitRoll(record) {
      const { rolls } = read();
      const latest = rolls.at(-1);
      if (latest && latest.day >= record.day) throw new PlayError('storage'); // never replace a roll
      write({ schema: 1, rolls: [...rolls, record] });
    },

    setPoem: (day, poem) =>
      withPlayLock(async () => {
        const { rolls } = read();
        const latest = rolls.at(-1);
        if (latest?.day !== day) throw new DayOverError();
        if (!isAllowedPoem(latest, poem)) throw new RangeError('That poem uses words this roll does not have');
        write({ schema: 1, rolls: [...rolls.slice(0, -1), { ...latest, poem }] });
      }),

    subscribe(onChange) {
      const onStorage = (event: StorageEvent) => {
        // A null key means everything was cleared.
        if (event.key !== SAVE_KEY && event.key !== null) return;
        if (event.storageArea === withStorage((s) => s)) onChange();
      };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    },
  };
}
