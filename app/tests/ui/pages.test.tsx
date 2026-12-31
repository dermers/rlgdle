// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { version } from '../../package.json';
import { BADGES } from '../../src/game';
import { DAY, goTo, preferReducedMotion, press, setUpApp, start } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

describe('other pages', () => {
  it('lists every badge, and moves focus to the new heading', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', DAY)]));
    await goTo('#/collection');
    expect(document.activeElement?.textContent).toBe('Collection');
    expect(document.title).toBe('Collection | RLGdl');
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

  it('lists what is left to find in one list, likeliest first', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', DAY)]));
    await goTo('#/collection');
    fireEvent.click(screen.getByRole('radio', { name: 'To find' }));
    expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual(['Within reach']);
    expect(screen.queryByRole('group', { name: 'Jump to a group' })).toBeNull();
    const names = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    const odds = names.map((name) => BADGES.find((badge) => badge.name === name)!.probability);
    expect(names).toHaveLength(BADGES.length - record('QUEEN', DAY).badges.length);
    expect(odds).toEqual(odds.toSorted((a, b) => b - a));
  });

  it('calls collected badges found', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', DAY)]));
    await goTo('#/collection');
    fireEvent.click(screen.getByRole('radio', { name: 'Found' }));
    expect(document.querySelector('.shelf-found')!.textContent).toBe('Found once, on Dec 30, 2026');
    expect(document.body.textContent).not.toMatch(/earned/i);
  });

  it('explains EP and hidden words', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await goTo('#/about');
    expect(document.body.textContent).toContain('EP, the game’s points');
    expect(document.body.textContent).toContain('side by side, left to right');
  });

  it('shows every release, newest first, from a link on the about page', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await goTo('#/about');
    expect(screen.getByRole('link', { name: 'Changelog' }).getAttribute('href')).toBe('#/changelog');
    await goTo('#/changelog');
    expect(document.activeElement?.textContent).toBe('Changelog');
    expect(document.title).toBe('Changelog | RLGdl');
    const releases = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(releases[0]).toContain(version);
    expect(releases.at(-1)).toBe('Dec 31, 2026 Version 1.0.0');
    expect(screen.getByRole('main').textContent).toContain('Find it at the bottom of the About page.');
    // The page sits under About, so that stays marked in the menu.
    expect(screen.getByRole('link', { name: 'About' }).getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('link', { name: 'How to play' }).getAttribute('href')).toBe('#/about');
  });

  it('spells the name in the header logo', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    const logo = screen.getByRole('link', { name: 'RLGdl' });
    expect([...logo.querySelectorAll('.tile')].map((tile) => tile.textContent)).toEqual(['R', 'L', 'G']);
    expect(logo.textContent).toBe('RLGdl');
  });

  it('leaves the last announcement behind when the page changes', async () => {
    preferReducedMotion();
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Roll');
    expect(screen.getByRole('status').textContent).toContain('You rolled');
    await goTo('#/collection');
    expect(screen.getByRole('status').textContent).toBe('');
  });
});
