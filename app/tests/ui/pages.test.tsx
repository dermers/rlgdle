// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BADGES } from '../../src/game';
import { DAY, goTo, setUpApp, start } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

describe('other pages', () => {
  it('lists every badge, and moves focus to the new heading', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', DAY)]));
    await goTo('#/collection');
    expect(document.activeElement?.textContent).toBe('Collection');
    expect(document.title).toBe('Collection | RLGdle');
    // Fails if the catalog gains a group the page doesn't know.
    expect(document.querySelectorAll('.shelf-badge')).toHaveLength(BADGES.length);
  });

  it('still names a badge that has been retired', async () => {
    const old = { ...record('QUEEN', DAY), badges: [{ id: 'old-badge', ep: 50, tiles: [0] }] };
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([old]));
    expect(screen.getByRole('heading', { name: 'Old Badge' })).toBeTruthy();
    await goTo('#/history');
    expect(document.querySelector('.past details')!.textContent).toContain('Old Badge');
  });
});
