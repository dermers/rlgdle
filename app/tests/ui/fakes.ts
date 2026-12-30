import { scoreRoll } from '../../src/game';
import { PlayError, type HostTime, type RollRecord, type RollSource, type Save, type SaveStore } from '../../src/play';

export function record(letters: string, day: string, poem: string[] = []): RollRecord {
  return { ...scoreRoll(letters), day, poem };
}

/** A host whose time is set by hand and moves with the page's timer, as a real one does. */
export function fakeSource(iso: string, letters = 'QUEEN') {
  let hostMs = Date.parse(iso);
  let setAt = performance.now();
  let offline = false;
  const source: RollSource = {
    async time(): Promise<HostTime> {
      if (offline) throw new PlayError('offline');
      const nowMs = hostMs + (performance.now() - setAt);
      return { day: new Date(nowMs).toISOString().slice(0, 10), nowMs };
    },
    roll: async () => scoreRoll(letters),
  };
  return {
    source,
    setOffline: (value: boolean) => (offline = value),
    setTime: (next: string) => {
      hostMs = Date.parse(next);
      setAt = performance.now();
    },
  };
}

export function fakeStore(rolls: RollRecord[] = []) {
  let save: Save = { schema: 1, rolls };
  let recovered = false;
  const listeners = new Set<() => void>();
  const store: SaveStore = {
    load: async () => save,
    commitRoll: async (next) => {
      save = { schema: 1, rolls: [...save.rolls, next] };
    },
    setPoem: async (day, poem) => {
      save = { schema: 1, rolls: save.rolls.map((roll) => (roll.day === day ? { ...roll, poem } : roll)) };
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get recovered() {
      return recovered;
    },
  };
  return {
    store,
    rolls: () => save.rolls,
    /** As if another tab had written it. */
    rollElsewhere: (next: RollRecord) => {
      save = { schema: 1, rolls: [...save.rolls, next] };
      listeners.forEach((listener) => listener());
    },
    /** As if another tab had cleared the save, or damaged it. */
    loseElsewhere: (damaged: boolean) => {
      save = { schema: 1, rolls: [] };
      recovered = damaged;
      listeners.forEach((listener) => listener());
    },
  };
}
