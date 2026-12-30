import * as game from '../game';
import type { ScoredRoll } from '../game/types';
import { readHostTime, type HostClockDeps } from './hostClock';
import type { RollSource } from './types';

export interface HostRollSourceDeps extends HostClockDeps {
  randomLetters?: () => string;
  scoreRoll?: (letters: string) => ScoredRoll;
}

/** Takes the day from the site's host and the letters from this device. */
export function createHostRollSource(deps: HostRollSourceDeps = {}): RollSource {
  const { randomLetters = () => game.randomLetters(), scoreRoll = game.scoreRoll } = deps;
  return {
    time: () => readHostTime(deps),
    roll: async () => scoreRoll(randomLetters()),
  };
}
