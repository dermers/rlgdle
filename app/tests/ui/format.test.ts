import { describe, expect, it } from 'vitest';
import { formatDay, formatNumber, formatOdds, nameFromId } from '../../src/ui/format';

describe('format', () => {
  it('groups thousands', () => expect(formatNumber(141087)).toBe('141,087'));
  it('shows odds to two significant figures', () => {
    expect(formatOdds(0.6612)).toBe('66%');
    expect(formatOdds(0.00073)).toBe('0.073%');
    expect(formatOdds(0.0000022)).toBe('0.00022%');
    expect(formatOdds(0.05)).toBe('5%');
    expect(formatOdds(1 / 11_863_326)).toBe('1 in 11.9 million');
  });
  it('shows the UTC day wherever the player is', () => expect(formatDay('2026-12-30')).toBe('Dec 30, 2026'));
  it('names retired badges from their ID', () => expect(nameFromId('two-letter-word')).toBe('Two Letter Word'));
});
