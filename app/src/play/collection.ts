import { badgeById } from '../game';
import type { DayKey, RollRecord, Save } from './types';

/** Every badge ever earned, by ID. */
export function collection(save: Save): Map<string, { count: number; firstDay: DayKey }> {
  const found = new Map<string, { count: number; firstDay: DayKey }>();
  for (const { day, badges } of save.rolls) {
    for (const { id } of badges) {
      const entry = found.get(id);
      if (entry) entry.count += 1;
      else found.set(id, { count: 1, firstDay: day });
    }
  }
  return found;
}

/** How many of today's catalog have been found. Badges that no longer exist don't count. */
export function badgesFound(save: Save): number {
  return [...collection(save).keys()].filter((id) => badgeById(id) !== undefined).length;
}

/** Whether this roll was the first to earn the badge. The roll doesn't have to be saved yet. */
export function isNewBadge(save: Save, record: RollRecord, badgeId: string): boolean {
  return hasBadge(record, badgeId) && !save.rolls.some((roll) => roll.day < record.day && hasBadge(roll, badgeId));
}

export function lifetimeEp(save: Save): number {
  return save.rolls.reduce((total, { ep }) => total + ep, 0);
}

/** The roll with the most EP; the earliest if tied. */
export function bestRoll(save: Save): RollRecord | undefined {
  return save.rolls.reduce<RollRecord | undefined>((best, roll) => (best && best.ep >= roll.ep ? best : roll), undefined);
}

function hasBadge(record: RollRecord, badgeId: string): boolean {
  return record.badges.some(({ id }) => id === badgeId);
}
