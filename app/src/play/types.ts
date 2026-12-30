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
  setPoem(day: DayKey, poem: string[]): Promise<void>;
  /** Calls back when another tab changes the save. Returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void;
  /** True if an unreadable save was found and set aside. */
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
