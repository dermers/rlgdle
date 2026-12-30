import { badgeById } from '../game';
import type { Tier } from '../game/types';
import { poemText } from './poem';
import type { RollRecord } from './types';

const SITE_URL = 'https://dermers.github.io/rlgdle/';
const BADGES_SHOWN = 3;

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
  const sections = [
    `RLGdle 🎲 ${record.letters}`,
    `${SQUARES[record.tier]} ${record.tier.toUpperCase()} • ${side === 'top' ? 'Top' : 'Bottom'} ${percent}%`,
    badgeLines(record),
    record.poem.length > 0 ? `"${poemText(record.poem)}"` : '',
    `${record.ep.toLocaleString('en-US')} EP\n${SITE_URL}`,
  ];
  return sections.filter((section) => section !== '').join('\n\n');
}

/** Badges are already highest EP first. Ones retired since the roll are counted but can't be named. */
function badgeLines({ badges }: RollRecord): string {
  const shown = badges.flatMap(({ id }) => badgeById(id) ?? []).slice(0, BADGES_SHOWN);
  const lines = shown.map(({ tier, emoji, name }) => `${SQUARES[tier]} ${emoji} ${name}`);
  const more = badges.length - shown.length;
  if (more > 0) lines.push(`+${more} more`);
  return lines.join('\n');
}
