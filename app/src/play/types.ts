import type { ScoredRoll } from '../game/types';

/** A UTC calendar day, such as "2026-12-30". Compares correctly as text. */
export type DayKey = string;

export interface RollRecord extends ScoredRoll {
  day: DayKey;
  poem: string[];
}

export interface Save {
  schema: 1;
  /** Oldest first, at most one per day. */
  rolls: RollRecord[];
}

export interface HostTime {
  day: DayKey;
  nowMs: number;
}

/** Decides what day it is and what today's roll is. A server can replace this. */
export interface RollSource {
  time(): Promise<HostTime>;
  roll(day: DayKey): Promise<ScoredRoll>;
}

/** Keeps the player's rolls. An account can replace this. */
export interface SaveStore {
  load(): Promise<Save>;
  /** Resolves only once the roll is safely kept. Rejects with PlayError('storage') otherwise. */
  commitRoll(record: RollRecord): Promise<void>;
  /** Rejects with DayOverError for any roll but the latest, and RangeError for words it can't use. */
  setPoem(day: DayKey, poem: string[]): Promise<void>;
  /** Calls back when another tab changes the save. Returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void;
  /** True if the save couldn't be read, until a new one is safely kept. */
  readonly recovered: boolean;
}

export class PlayError extends Error {
  readonly code: 'offline' | 'storage';

  constructor(code: 'offline' | 'storage') {
    super(code);
    this.name = 'PlayError';
    this.code = code;
  }
}

/** A poem can't change once its roll's day is over. */
export class DayOverError extends Error {
  constructor() {
    super("That roll's day is over");
    this.name = 'DayOverError';
  }
}
