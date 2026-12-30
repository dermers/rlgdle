import { badgeById, type EarnedBadge, type ScoredRoll } from '../game';
import { poemBank, type DayKey, type RollRecord, type Save } from '../play';
import { formatNumber, plural } from './format';

/** The one-per-letter badges, in tile order, apart from all the others. */
export function splitBadges({ badges }: ScoredRoll): { letters: EarnedBadge[]; patterns: EarnedBadge[] } {
  const isLetter = ({ id }: EarnedBadge) => badgeById(id)?.group === 'letters';
  return {
    letters: badges.filter(isLetter).sort((a, b) => a.tiles[0]! - b.tiles[0]!),
    patterns: badges.filter((badge) => !isLetter(badge)),
  };
}

/** The tiles of the longest hidden word, if it has three letters or more. */
export function wordMoment({ letters, words }: ScoredRoll): number[] {
  const word = words.find(({ length }) => length >= 3);
  if (!word) return [];
  const start = letters.toLowerCase().indexOf(word);
  return start < 0 ? [] : Array.from(word, (_, i) => start + i);
}

const LOWEST_RANK_SHOWN = 5;
const ordinals = new Intl.PluralRules('en-US', { type: 'ordinal' });
const SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'st', two: 'nd', few: 'rd' };

/** How this roll ranks among all of them, by EP. Says nothing about a roll far down the list. */
export function bestLine({ rolls }: Save, record: RollRecord): string | undefined {
  const others = rolls.filter(({ day }) => day !== record.day);
  if (others.length === 0) return 'Your first roll is in the books.';
  const rank = 1 + others.filter(({ ep }) => ep > record.ep).length;
  if (rank === 1) return others.some(({ ep }) => ep === record.ep) ? 'Ties your best roll.' : 'Your best roll yet!';
  if (rank > LOWEST_RANK_SHOWN) return undefined;
  return `Your ${rank}${SUFFIXES[ordinals.select(rank)] ?? 'th'} best roll of ${formatNumber(others.length + 1)}.`;
}

export function collectionLine({ fresh, found, total }: { fresh: number; found: number; total: number }): string {
  return fresh > 0
    ? `${plural(fresh, 'new badge')}. ${found} of ${total} found.`
    : `${found} of ${total} badges found.`;
}

const SCRAP_LINES = [
  'Gloriously bad.',
  'Bottom 1%. That takes talent.',
  'So bad it’s special.',
  'The letters have given up.',
  'Frame this one.',
  'As rare as Mythic. Just the other way.',
];

/** Stays the same all day. */
export function scrapLine(day: DayKey): string {
  return SCRAP_LINES[(Date.parse(`${day}T00:00:00Z`) / 86_400_000) % SCRAP_LINES.length]!;
}

/** Three words from across the roll's poem words, to show what a poem could use. */
export function teaserWords(record: RollRecord): string[] {
  const { words, linking } = poemBank(record);
  const choices = [...new Set(words)].filter((word) => word.length >= 3 && !linking.includes(word));
  // Every roll has letter words, like "papa", so lead with the others when there are enough.
  const own = new Set(splitBadges(record).patterns.flatMap(({ id }) => badgeById(id)?.poemWords ?? []));
  const special = choices.filter((word) => own.has(word));
  if (special.length >= 3) return spread(special);
  return spread(choices);
}

/** Three evenly spaced words, or all of them if there are no more. */
function spread(words: string[]): string[] {
  return words.length <= 3 ? words : [0, 1, 2].map((i) => words[Math.floor((i * words.length) / 3)]!);
}
