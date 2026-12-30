// @vitest-environment jsdom
import { act, cleanup, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { button, DAY, press, setUpApp, start, wait } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

/** The result view decides the exact label. */
const ROLL = 'Roll';

describe('loading Today', () => {
  it('offers a roll when the latest roll is from an earlier day', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('BOATS', '2026-12-29')]));
    expect(button(ROLL)).toBeTruthy();
    expect(screen.getByText('Your best roll so far')).toBeTruthy();
  });

  it('shows the finished roll for today, or a later day, with no replay', async () => {
    for (const day of [DAY, '2027-01-02']) {
      await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', day)]));
      expect(screen.getAllByRole('img', { name: 'Q U E E N' })).toHaveLength(1);
      expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
      expect(screen.queryByRole('button', { name: ROLL })).toBeNull();
      expect(screen.getByRole('status').textContent).toBe('');
      cleanup();
    }
  });

  it('shows the latest roll when the day is unknown, or offers a roll when there is none', async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    host.setOffline(true);
    await start(host, fakeStore([record('QUEEN', '2026-12-20')]));
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /poem/ })).toBeNull();

    host.setOffline(false);
    await press('Check again');
    expect(button(ROLL)).toBeTruthy();
    cleanup();

    host.setOffline(true);
    await start(host, fakeStore());
    expect(button(ROLL)).toBeTruthy();
  });
});

describe('when the day cannot be checked', () => {
  const offline = async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    host.setOffline(true);
    await start(host, fakeStore([record('QUEEN', '2026-12-20')]));
    return host;
  };

  it('keeps checking by itself', async () => {
    const host = await offline();
    await wait(12000);
    expect(screen.queryByRole('button', { name: ROLL })).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('');
    host.setOffline(false);
    await wait(5000);
    expect(button(ROLL)).toBeTruthy();
  });

  it('says so when checking again fails too', async () => {
    await offline();
    await press('Check again');
    expect(screen.getByRole('status').textContent).toBe('Still can’t check for a new roll');
  });
});

describe('when the save goes missing', () => {
  it.each([true, false])('does not call it a new day (damaged: %s)', async (damaged) => {
    const save = fakeStore([record('QUEEN', DAY)]);
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    act(() => save.loseElsewhere(damaged));
    await wait();
    expect(document.body.textContent).not.toContain('It’s a new day');
    expect(button(ROLL)).toBeTruthy();
    expect(document.body.textContent!.includes('We couldn’t read your past rolls, so you’re starting fresh.')).toBe(damaged);
  });
});

describe('before rolling', () => {
  it('shows a new player an example', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    expect(screen.getByRole('heading', { name: 'An example roll' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'How to play' })).toBeTruthy();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('shows a returning player their best roll, last roll and progress', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', '2026-12-20'), record('PCKSY', '2026-12-28')]));
    expect(screen.queryByRole('heading', { name: 'An example roll' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Your best roll so far' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Your last roll' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'P C K S Y' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /^\d+ of \d+ badges found$/ }).getAttribute('href')).toBe('#/collection');
  });

  it('does not show one roll twice', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', '2026-12-20')]));
    expect(screen.getAllByRole('img', { name: 'Q U E E N' })).toHaveLength(1);
    expect(screen.queryByRole('heading', { name: 'Your last roll' })).toBeNull();
  });
});

describe('midnight', () => {
  it('says a new roll is ready', async () => {
    await start(fakeSource(`${DAY}T23:59:50Z`), fakeStore([record('QUEEN', DAY)]));
    await wait(10_500);
    expect(screen.getByRole('status').textContent).toBe('A new roll is ready');
  });

  it('counts down, offers a new roll and closes the poem editor', async () => {
    await start(fakeSource(`${DAY}T23:59:50Z`), fakeStore([record('QUEEN', DAY)]));
    expect(screen.getByRole('timer').textContent).toBe('0h 00m 10s');
    await wait(3000);
    expect(screen.getByRole('timer').textContent).toBe('0h 00m 07s');
    await press('Write a poem');
    expect(screen.getByRole('dialog')).toBeTruthy();

    await wait(7500);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('button', { name: /poem/ })).toBeNull();
    expect(button(ROLL)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('It’s a new day, so this poem can’t be changed.');
    expect(document.activeElement?.textContent).toBe('Your last roll');
    // The old result can still be read until the next roll.
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
  });

  it('keeps asking if the host is not there yet or still says it is the same day', async () => {
    const host = fakeSource(`${DAY}T23:59:58Z`);
    await start(host, fakeStore([record('QUEEN', DAY)]));
    host.setOffline(true);
    await wait(4000);
    expect(screen.queryByRole('button', { name: ROLL })).toBeNull();
    host.setOffline(false);
    host.setTime(`${DAY}T23:59:50Z`);
    await wait(5000);
    expect(screen.queryByRole('button', { name: ROLL })).toBeNull();
    await wait(6000);
    expect(button(ROLL)).toBeTruthy();
  });

  it('rolls again after midnight', async () => {
    const save = fakeStore([record('BOATS', DAY)]);
    await start(fakeSource(`${DAY}T23:59:59Z`), save);
    await wait(1500);
    await press(ROLL);
    await press('Skip');
    expect(save.rolls().map((roll) => roll.day)).toEqual([DAY, '2026-12-31']);
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(button('Write a poem')).toBeTruthy();
  });
});
