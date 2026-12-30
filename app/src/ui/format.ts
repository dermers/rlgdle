import type { DayKey } from '../play';

const numbers = new Intl.NumberFormat('en-US');
const bigNumbers = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  compactDisplay: 'long',
  maximumSignificantDigits: 3,
});
const days = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatNumber(value: number): string {
  return numbers.format(value);
}

/** A share from 0 to 1 as a percentage with two significant figures, or "1 in 11.9 million" for the very rarest. */
export function formatOdds(probability: number): string {
  if (probability > 0 && probability < 1e-6) return `1 in ${bigNumbers.format(1 / probability)}`;
  const percent = probability * 100;
  if (percent <= 0) return '0%';
  const decimals = Math.max(0, 1 - Math.floor(Math.log10(percent)));
  const text = percent.toFixed(Math.min(20, decimals));
  return `${text.includes('.') ? text.replace(/\.?0+$/, '') : text}%`;
}

export function formatDay(day: DayKey): string {
  return days.format(new Date(`${day}T00:00:00Z`));
}

/** A readable name for a badge that is no longer in the catalog. */
export function nameFromId(id: string): string {
  return id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${formatNumber(count)} ${count === 1 ? one : many}`;
}
