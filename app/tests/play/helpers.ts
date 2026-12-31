import type { BadgeInfo, EarnedBadge, ScoredRoll } from '../../src/game/types';
import type { RollRecord, RollSource } from '../../src/play/types';

/** Stands in for src/game, so these tests check play logic against known badges. */
export function badge(
  id: string,
  name: string,
  emoji: string,
  tier: BadgeInfo['tier'],
  poemWords: string[],
  group: BadgeInfo['group'] = 'words',
): BadgeInfo {
  return { id, name, emoji, tier, poemWords, group, rule: 'A rule.', ep: 1, probability: 0.1 };
}

export const FAKE_BADGES: BadgeInfo[] = [
  badge('real-word', 'Real Word', '👑', 'epic', ['real', 'word', 'crown']),
  badge('double-letter', 'Double Letter', '👯', 'common', ['double', 'letter', 'twin']),
  badge('echo', 'Echo', '🔊', 'common', ['echo', 'sound']),
  badge('typo', 'Typo', '🤏', 'uncommon', ['typo', 'almost']),
  badge('fiesta', 'Fiesta', '🪅', 'rare', ['fiesta', 'dance'], 'languages'),
  badge('sehr-gut', 'Sehr Gut', '🏰', 'rare', ['sehr', 'gut'], 'languages'),
  badge('por-favor', 'Por Favor', '🌮', 'common', ['por', 'favor'], 'languages'),
  badge('quebec', 'Quebec', '⚜️', 'common', ['quebec', 'quiet'], 'letters'),
  badge('uniform', 'Uniform', '👔', 'common', ['uniform', 'under'], 'letters'),
];

/** Stands in for a word that was blocked after a roll was saved. */
export const BLOCKED_SINCE = 'zzzzz';

export function fakeGame() {
  return {
    canName: (word: string) => word !== BLOCKED_SINCE,
    badgeById: (id: string) => FAKE_BADGES.find((info) => info.id === id),
    // Real thresholds, near enough: rarer badges are worth more.
    earnedTier: (ep: number) => (ep > 100_000 ? 'epic' : ep > 1000 ? 'uncommon' : 'common'),
    randomLetters: () => 'QUEEN',
    scoreRoll: (letters: string) => scored(letters),
  };
}

export function earned(id: string, ep = 10, word?: string): EarnedBadge {
  return { id, ep, tiles: [0, 1], ...(word === undefined ? {} : { word }) };
}

export function scored(letters = 'QUEEN', over: Partial<ScoredRoll> = {}): ScoredRoll {
  return {
    letters,
    ep: 141_087,
    tier: 'mythic',
    percentile: { side: 'top', percent: '0.30' },
    badges: [earned('real-word', 137_580, 'queen'), earned('double-letter', 667), earned('echo', 556)],
    words: ['queen', 'quee'],
    rulesetVersion: 1,
    ...over,
  };
}

export function record(day = '2026-12-30', over: Partial<RollRecord> = {}): RollRecord {
  return { ...scored(), day, poem: [], ...over };
}

export class FakeStorage implements Storage {
  readonly items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
}

/** An exclusive lock shared by every "tab" that uses the same instance. */
export function fakeLocks() {
  let tail: Promise<unknown> = Promise.resolve();
  const names: string[] = [];
  return {
    names,
    request<T>(name: string, run: () => Promise<T>): Promise<T> {
      names.push(name);
      const result = tail.then(run);
      tail = result.catch(() => undefined);
      return result;
    },
  };
}

/** Gives different letters each time, so a second roll can't go unnoticed. */
export function fakeSource(day = '2026-12-30') {
  const rolls = ['QUEEN', 'LEVEL', 'SHAWN', 'ABCDE'];
  const source = {
    day,
    rollCount: 0,
    async time() {
      await new Promise((resolve) => setTimeout(resolve, 1));
      return { day: source.day, nowMs: Date.parse(source.day) };
    },
    async roll() {
      await new Promise((resolve) => setTimeout(resolve, 1));
      return scored(rolls[source.rollCount++ % rolls.length]);
    },
  };
  return source satisfies RollSource;
}
