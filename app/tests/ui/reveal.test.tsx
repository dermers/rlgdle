// @vitest-environment jsdom
import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BADGES } from '../../src/game';
import { PlayError, type RollRecord } from '../../src/play';
import { scrapLine } from '../../src/ui/result';
import { button, DAY, goTo, press, preferReducedMotion, setUpApp, start, wait } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

vi.mock('../../src/play', async (load) => ({
  ...(await load<typeof import('../../src/play')>()),
  nearestWord: () => ({ screen: 'Two changes from PICKS.', share: undefined }),
}));

setUpApp();

const HOST = `${DAY}T10:00:00Z`;
/** Shows a finished roll, as after a reload. */
const show = async (letters: string, earlier: RollRecord[] = []) =>
  start(fakeSource(HOST), fakeStore([...earlier, record(letters, DAY)]));
const roll = async (letters: string, earlier: RollRecord[] = []) => {
  await start(fakeSource(HOST, letters), fakeStore(earlier));
  button('Roll').focus();
  await press('Roll');
};
const cards = () => [...document.querySelectorAll('.breakdown h3')].map((heading) => heading.textContent);
const total = () => document.querySelector('.total')!.textContent;

describe('rolling', () => {
  it('reveals the letters, then the badges, then announces the result once', async () => {
    const save = fakeStore();
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    await press('Roll');
    expect(save.rolls()).toHaveLength(1);
    expect(screen.queryByRole('img', { name: 'Q U E E N' })).toBeNull();
    expect(button('Skip')).toBeTruthy();

    const status = screen.getByRole('status');
    const heard: string[] = [];
    new MutationObserver(() => status.textContent && heard.push(status.textContent)).observe(status, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    await wait(5000);
    expect(screen.queryByText('Badge breakdown')).toBeNull();
    await wait(15000);
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.getByText('Badge breakdown')).toBeTruthy();
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatch(/^You rolled Q U E E N\. Mythic, top [\d.]+%\. [\d,]+ EP from \d+ badges\.$/);
  });

  it('keeps a moment of silence before Crickets', async () => {
    await roll('OAVNB');
    const landed: Record<string, number> = {};
    for (let ms = 0; ms < 15_000; ms += 50) {
      for (const name of cards()) landed[name!] ??= ms;
      await wait(50);
    }
    // The last badge usually takes 1 second.
    expect(landed['Crickets']! - landed['All Different']!).toBeGreaterThan(1500);
  });

  it('hides the spinning letters from assistive technology', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Roll');
    await wait(1500);
    expect(document.querySelector('.tile[data-state="next"]')!.closest('[aria-hidden="true"]')).toBeTruthy();
    expect(button('Skip').closest('[aria-hidden]')).toBeNull();
  });

  it('can be skipped at any point', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Roll');
    await wait(800);
    await press('Skip');
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('You rolled');
  });

  it('shows the result at once with reduced motion', async () => {
    preferReducedMotion();
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Roll');
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('You rolled');
  });

  it('is finished when the player comes back from another page', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Roll');
    await wait(1000);
    await goTo('#/history');
    await goTo('#/');
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
  });

  it('rolls once however fast Roll is pressed', async () => {
    const save = fakeStore();
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    const generate = button('Roll');
    fireEvent.click(generate);
    fireEvent.click(generate);
    await wait();
    expect(save.rolls()).toHaveLength(1);
  });

  it('shows no letters until the roll is safely kept, and explains a failure', async () => {
    const save = fakeStore();
    let fail: (reason: Error) => void = () => undefined;
    save.store.commitRoll = () => new Promise((_, reject) => (fail = reject));
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    await press('Roll');
    await wait(3000);
    expect([...document.querySelectorAll('.before .tile')].map((tile) => tile.textContent)).toEqual(Array(5).fill('?'));
    fail(new PlayError('storage'));
    await wait();
    expect(screen.getByRole('alert').textContent).toBe(
      'Your browser is blocking saved data, so your roll can’t be kept. Allow it and try again.',
    );
  });

  it('explains when the host is out of reach, then works again', async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    await start(host, fakeStore());
    host.setOffline(true);
    await press('Roll');
    expect(screen.getByRole('alert').textContent).toBe('Can’t roll right now. Check your connection and try again.');
    host.setOffline(false);
    await press('Roll');
    expect(button('Skip')).toBeTruthy();
  });

  it('shows a roll made in another tab', async () => {
    const save = fakeStore();
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    act(() => save.rollElsewhere(record('BOATS', DAY)));
    await wait();
    expect(screen.getByRole('img', { name: 'B O A T S' })).toBeTruthy();
  });
});

describe('badge notes', () => {
  it('suggests the word a typo was close to', async () => {
    await show('QUEEM');
    expect(screen.getAllByText((_, node) => node?.className === 'badge-note' && node.textContent === 'Did you mean QUEEN?').length).toBeGreaterThan(0);
  });

  it('names what a Finds badge found, from its word or else its letters', async () => {
    await show('CRANE');
    expect(document.body.textContent).toContain('You found CRANE.');
    expect(document.body.textContent).toContain('You found NE.');
  });

  it('shows the working on number badges', async () => {
    await show('QUEEM');
    expect(screen.getByRole('img', { name: 'Q 17, U 21, E 5, E 5, M 13. Total 61' }).textContent).toContain('= 61');
  });

  it('takes a badge’s tier from the EP it earned at the time', async () => {
    const old = record('XDJYN', DAY);
    old.badges = [{ id: 'retired-badge', ep: 1e9, tiles: [0] }, ...old.badges];
    await start(fakeSource(HOST), fakeStore([old]));
    expect(screen.getByText('Retired Badge').closest('article')!.dataset.tier).toBe('mythic');
  });

  it('gives no word when the badge has none, as when Swapped already names it', async () => {
    const roll = record('HOSUE', DAY);
    expect(roll.badges.find(({ id }) => id === 'swapped')?.word).toBe('house');
    roll.badges = roll.badges.map(({ word, ...badge }) => (badge.id === 'swapped' ? badge : { ...badge, ...(word && { word }) }));
    await start(fakeSource(HOST), fakeStore([roll]));
    const card = screen.getByRole('heading', { name: 'Swapped' }).closest('article')!;
    expect(card.querySelector('.badge-note')).toBeNull();
  });

  it('names the word in only part of the roll read backwards', async () => {
    await show('XKRAP');
    expect(document.body.textContent).toContain('You found PARK, right to left.');
  });

  it('says which word a reversed roll spells', async () => {
    await show('NEEUQ');
    expect(document.body.textContent).toContain('You found QUEEN, right to left.');
  });
});

describe('the order of the reveal', () => {
  it('floats each letter badge as its tile locks, and skips repeats', async () => {
    await roll('LEVEL');
    await wait(1050);
    expect(document.querySelectorAll('.float')).toHaveLength(0);
    await wait(100);
    expect(document.querySelector('.floats')!.textContent).toMatch(/Lima\+\d+/);
    await wait(500);
    const lima = record('LEVEL', DAY).badges.find(({ id }) => id === 'lima')!;
    expect(total()).toBe(`${lima.ep} EP`);
    await wait(4800);
    expect([...document.querySelectorAll('.float')].map((float) => float.textContent!.match(/[A-Z][a-z]+/)![0])).toEqual([
      'Lima',
      'Echo',
      'Victor',
    ]);
  });

  it('lights the hidden word, then lands the letters card under everything else', async () => {
    await roll('XBOAT');
    await wait(6500);
    expect([...document.querySelectorAll('[data-word]')].map((tile) => tile.textContent)).toEqual(['B', 'O', 'A', 'T']);
    expect(cards()).toEqual([]);
    await wait(850);
    expect(document.querySelectorAll('[data-word]')).toHaveLength(0);
    expect(cards()).toEqual(['Your letters']);
    await wait(500);
    expect(cards()).toHaveLength(2);
    expect(cards().at(-1)).toBe('Your letters');
    await wait(12000);
    expect(cards().at(-1)).toBe('Your letters');
    expect(document.querySelector('.breakdown-count')!.textContent).toMatch(
      new RegExp(`^${record('XBOAT', DAY).badges.length} badges`),
    );
  });

  it('starts at the top of the page', async () => {
    await roll('QUEEN');
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('shows neither floats nor the word when skipped', async () => {
    await roll('XBOAT');
    await wait(1200);
    await press('Skip');
    expect(document.querySelector('.float, [data-word]')).toBeNull();
    expect(cards().length).toBeGreaterThan(1);
  });
});

describe('the result', () => {
  it('says how close the letters came, what is new and how the roll ranks', async () => {
    await show('XDJYN');
    expect(document.querySelector('.roll-hero')!.textContent).toContain('Two changes from PICKS.');
    const badges = record('XDJYN', DAY).badges.length;
    const link = screen.getByRole('link', { name: `${badges} new badges. ${badges} of ${BADGES.length} found.` });
    expect(link.getAttribute('href')).toBe('#/collection');
    expect(document.body.textContent).toContain('Your first roll is in the books.');
    expect(document.body.textContent).toContain('Lifetime EP');
  });

  it('gives a Scrap roll a line of its own', async () => {
    const scrap = { ...record('XDJYN', DAY), tier: 'scrap' as const };
    await start(fakeSource(HOST), fakeStore([scrap]));
    expect(document.body.textContent).toContain(scrapLine(DAY));
  });

  it('dates a roll it can’t vouch for, and doesn’t call it today’s', async () => {
    const host = fakeSource(HOST);
    host.setOffline(true);
    await start(host, fakeStore([record('QUEEN', '2026-12-20')]));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Your last roll');
    expect(document.body.textContent).toContain('Dec 20, 2026');
  });
});

describe('the buttons', () => {
  const names = () => [...document.querySelectorAll('.actions button')].map((element) => element.textContent);

  it('keeps their space from the start, out of reach until shortly after they appear', async () => {
    await roll('QUEEN');
    const actions = document.querySelector('.actions')!;
    expect(actions.closest('[inert]')).toBeTruthy();
    expect(actions.closest('.action-area')!.contains(button('Skip'))).toBe(true);
    await press('Skip');
    expect(document.querySelector('.actions')!.closest('[inert]')).toBeTruthy();
    await wait(2200);
    expect(document.querySelector('.actions')!.closest('[inert]')).toBeNull();
  });

  it('suggests a poem first, then puts Share first and focuses it', async () => {
    await show('QUEEN');
    expect(names()).toEqual(['Write a poem', 'Share']);
    expect(document.body.textContent).toMatch(/Today’s words: \w+, \w+, \w+/);
    await press('Write a poem');
    await press('the');
    await press('Save');
    expect(names()).toEqual(['Share', 'Edit your poem']);
    expect(document.activeElement).toBe(button('Share'));
    expect(document.body.textContent).not.toContain('Today’s words');
  });
});

describe('focus', () => {
  const focused = () => document.activeElement!.textContent;

  it('goes to the heading when Roll and Skip disappear', async () => {
    await roll('QUEEN');
    expect(focused()).toBe('Rolling your letters');
    button('Skip').focus();
    await press('Skip');
    expect(focused()).toBe('Today’s roll');
  });

  it('stays where the player put it when the reveal ends', async () => {
    await roll('QUEEN');
    const link = screen.getByRole('link', { name: 'History' });
    link.focus();
    await wait(20000);
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    expect(document.activeElement).toBe(link);
  });

  it('goes to the heading with reduced motion too', async () => {
    preferReducedMotion();
    await roll('QUEEN');
    expect(focused()).toBe('Today’s roll');
  });

  it('is left alone when the page opens on a finished roll', async () => {
    await show('QUEEN');
    expect(document.activeElement).toBe(document.body);
  });

  it('stays on Roll when a new day’s roll fails', async () => {
    const host = fakeSource(`${DAY}T23:59:59Z`);
    await start(host, fakeStore([record('QUEEN', DAY)]));
    await wait(1500);
    host.setOffline(true);
    button('Roll').focus();
    await press('Roll');
    expect(screen.getByRole('alert').textContent).toContain('Can’t roll right now.');
    expect(document.activeElement).toBe(button('Roll'));
  });
});
