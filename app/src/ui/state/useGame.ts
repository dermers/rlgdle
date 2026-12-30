import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DayOverError,
  PlayError,
  rollToday,
  savePoem as savePoemToday,
  type DayKey,
  type HostTime,
  type RollRecord,
  type RollSource,
  type Save,
  type SaveStore,
} from '../../play';
import { REDUCED_MOTION } from '../useMediaQuery';

const RETRY_MS = 5000;
const EMPTY_SAVE: Save = { schema: 1, rolls: [] };

/** The host's time when it was read, on this page's steady timer. The device clock is never used. */
export interface Clock {
  day: DayKey;
  hostMs: number;
  readAt: number;
}

export type Phase = 'loading' | 'ready' | 'rolling' | 'revealing' | 'done';

export interface Game {
  phase: Phase;
  save: Save;
  /** The roll to show. Never set before the roll is safely kept. */
  record: RollRecord | undefined;
  /** Undefined while the day can't be confirmed. */
  clock: Clock | undefined;
  error: PlayError['code'] | undefined;
  recovered: boolean;
  roll(): Promise<void>;
  finishReveal(): void;
  /** Asks what day it is again and reloads the save. Resolves to whether the host answered. */
  refresh(): Promise<boolean>;
  /** Rejects with DayOverError once the roll's day is over, or PlayError if it couldn't be saved. */
  savePoem(record: RollRecord, poem: string[]): Promise<void>;
}

/** The latest roll if it belongs to `day`. With no known day, the latest roll whatever its date. */
export function currentRoll(save: Save, day: DayKey | undefined): RollRecord | undefined {
  const latest = save.rolls.at(-1);
  return latest && (day === undefined || latest.day >= day) ? latest : undefined;
}

function toClock({ day, nowMs }: HostTime): Clock {
  return { day, hostMs: nowMs, readAt: performance.now() };
}

export function useGame(source: RollSource, store: SaveStore): Game {
  const [loaded, setLoaded] = useState(false);
  const [save, setSave] = useState(EMPTY_SAVE);
  const [clock, setClock] = useState<Clock>();
  const [error, setError] = useState<PlayError['code']>();
  const [rolling, setRolling] = useState(false);
  const [revealing, setRevealing] = useState<RollRecord>();
  const busy = useRef(false);

  const loadSave = useCallback(async () => {
    try {
      setSave(await store.load());
    } catch {
      setError('storage');
    }
  }, [store]);

  const refresh = useCallback(async () => {
    const [time] = await Promise.all([source.time().catch(() => undefined), loadSave()]);
    // If this check failed, an earlier clock is still counting correctly, so keep it.
    if (time) setClock(toClock(time));
    setLoaded(true);
    return time !== undefined;
  }, [source, loadSave]);

  useEffect(() => {
    void refresh();
    return store.subscribe(() => void loadSave());
  }, [refresh, loadSave, store]);

  useEffect(() => {
    // The page may have slept through midnight, or been offline when it loaded.
    const check = () => {
      if (document.visibilityState === 'visible' && !busy.current) void refresh();
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('online', check);
    };
  }, [refresh]);

  // Showing a roll without knowing whether it is today's: keep asking, as the countdown does.
  const dayUnknown = loaded && clock === undefined && save.rolls.length > 0;
  useEffect(() => {
    if (!dayUnknown) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const retryLater = () => {
      timer = setTimeout(async () => {
        if (!busy.current) await refresh();
        if (!stopped) retryLater();
      }, RETRY_MS);
    };
    retryLater();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [dayUnknown, refresh]);

  const roll = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRolling(true);
    setError(undefined);
    try {
      const { record, fresh } = await rollToday(source, store);
      await loadSave();
      // Midnight may have passed since this page last asked for the time.
      setClock((known) => (known && known.day < record.day ? { ...known, day: record.day } : known));
      if (fresh && !window.matchMedia(REDUCED_MOTION).matches) setRevealing(record);
      else busy.current = false;
      source.time().then((time) => setClock(toClock(time)), () => undefined);
    } catch (reason) {
      busy.current = false;
      setError(reason instanceof PlayError ? reason.code : 'offline');
    } finally {
      setRolling(false);
    }
  }, [source, store, loadSave]);

  const finishReveal = useCallback(() => {
    busy.current = false;
    setRevealing(undefined);
  }, []);

  const savePoem = useCallback(
    async (record: RollRecord, poem: string[]) => {
      try {
        await savePoemToday(source, store, record.day, poem);
      } catch (error) {
        // This page missed midnight, so catch up and offer the new roll.
        if (error instanceof DayOverError) void refresh();
        throw error;
      }
      await loadSave();
    },
    [source, store, loadSave, refresh],
  );

  const current = revealing ?? currentRoll(save, clock?.day);
  let phase: Phase = current ? 'done' : 'ready';
  if (!loaded) phase = 'loading';
  else if (rolling) phase = 'rolling';
  else if (revealing) phase = 'revealing';

  return {
    phase,
    save,
    record: phase === 'revealing' || phase === 'done' ? current : undefined,
    clock,
    error,
    recovered: store.recovered,
    roll,
    finishReveal,
    refresh,
    savePoem,
  };
}
