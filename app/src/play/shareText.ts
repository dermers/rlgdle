import { earnedTier, type Tier } from '../game';
import { nearestWord } from './nearestWord';
import { poemText } from './poem';
import { topBadges } from './topBadges';
import type { RollRecord } from './types';

const SITE_URL = 'https://dermers.github.io/rlgdle/';

const SQUARES: Record<Tier, string> = {
  scrap: '⬛',
  common: '⬜',
  uncommon: '🟩',
  rare: '🟦',
  epic: '🟪',
  legendary: '🟧',
  mythic: '🟥',
};

export function shareText(record: RollRecord): string {
  const { side, percent } = record.percentile;
  const verdict = `${SQUARES[record.tier]} ${record.tier.toUpperCase()} • ${side === 'top' ? 'Top' : 'Bottom'} ${percent}%`;
  const nearest = nearestWord(record).share;
  const sections = [
    `RLGdle 🎲 ${record.letters}`,
    nearest === undefined ? verdict : `${verdict}\n${nearest}`,
    badgeLines(record),
    record.poem.length > 0 ? `"${poemText(record.poem)}"` : '',
    `${record.ep.toLocaleString('en-US')} EP\n${SITE_URL}`,
  ];
  return sections.filter((section) => section !== '').join('\n\n');
}

/** The top badges by name, then a count of every other badge, whatever its kind. */
function badgeLines(record: RollRecord): string {
  const shown = topBadges(record);
  const lines = shown.map(({ earned, info }) => `${SQUARES[earnedTier(earned.ep)]} ${info.emoji} ${info.name}`);
  const more = record.badges.length - shown.length;
  if (more > 0) lines.push(`+${more} more`);
  return lines.join('\n');
}
