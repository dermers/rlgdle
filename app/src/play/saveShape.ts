import type { EarnedBadge, Percentile, Tier } from '../game/types';
import type { DayKey, RollRecord, Save } from './types';

export type ParsedSave =
  | { status: 'ok'; save: Save }
  /** Written by a later version of the site. Must be left alone. */
  | { status: 'newer' }
  | { status: 'unreadable' };

/** Reads saved text without trusting it: anything the site couldn't have written is unreadable. */
export function parseSave(raw: string): ParsedSave {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return { status: 'unreadable' };
  }
  if (isObject(value) && typeof value.schema === 'number' && value.schema > 1) return { status: 'newer' };
  return isSave(value) ? { status: 'ok', save: value } : { status: 'unreadable' };
}

function isSave(value: unknown): value is Save {
  return (
    isObject(value) &&
    value.schema === 1 &&
    isListOf(value.rolls, isRollRecord) &&
    value.rolls.every((roll, i, rolls) => i === 0 || rolls[i - 1]!.day < roll.day)
  );
}

function isRollRecord(value: unknown): value is RollRecord {
  return (
    isObject(value) &&
    isDay(value.day) &&
    typeof value.letters === 'string' &&
    /^[A-Z]{5}$/.test(value.letters) &&
    isNumber(value.ep) &&
    isTier(value.tier) &&
    isPercentile(value.percentile) &&
    isListOf(value.badges, isEarnedBadge) &&
    isListOf(value.words, isText) &&
    isListOf(value.poem, isText) &&
    isNumber(value.rulesetVersion)
  );
}

function isEarnedBadge(value: unknown): value is EarnedBadge {
  return (
    isObject(value) &&
    isText(value.id) &&
    isNumber(value.ep) &&
    isListOf(value.tiles, isTile) &&
    (value.word === undefined || isText(value.word))
  );
}

function isPercentile(value: unknown): value is Percentile {
  return isObject(value) && (value.side === 'top' || value.side === 'bottom') && isText(value.percent);
}

function isDay(value: unknown): value is DayKey {
  if (!isText(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(value);
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(value); // rejects 30 February
}

const TIERS: readonly unknown[] = [
  'scrap',
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
] satisfies Tier[];

const isTier = (value: unknown): value is Tier => TIERS.includes(value);
const isTile = (value: unknown): value is number => Number.isInteger(value) && isNumber(value) && value <= 4;
const isNumber = (value: unknown): value is number => Number.isFinite(value) && (value as number) >= 0;
const isText = (value: unknown): value is string => typeof value === 'string';
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

function isListOf<T>(value: unknown, isItem: (item: unknown) => item is T): value is T[] {
  return Array.isArray(value) && value.every(isItem);
}
