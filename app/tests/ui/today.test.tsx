// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { button, DAY, press, setUpApp, start, wait } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

describe('loading Today', () => {
  it('offers Generate when the latest roll is from an earlier day', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('BOATS', '2026-12-29')]));
    expect(button('Generate')).toBeTruthy();
    expect(screen.getByText('Your best roll so far')).toBeTruthy();
  });

  it('shows the finished roll for today, or a later day, with no replay', async () => {
    for (const day of [DAY, '2027-01-02']) {
      await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', day)]));
      expect(screen.getAllByRole('img', { name: 'Q U E E N' })).toHaveLength(1);
      expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
      expect(screen.queryByRole('button', { name: 'Generate' })).toBeNull();
      expect(screen.getByRole('status').textContent).toBe('');
      cleanup();
    }
  });

  it('shows the latest roll when the day is unknown, or Generate when there is none', async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    host.setOffline(true);
    await start(host, fakeStore([record('QUEEN', '2026-12-20')]));
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /poem/ })).toBeNull();

    host.setOffline(false);
    await press('Check again');
    expect(button('Generate')).toBeTruthy();
    cleanup();

    host.setOffline(true);
    await start(host, fakeStore());
    expect(button('Generate')).toBeTruthy();
  });
});

describe('midnight', () => {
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
    expect(button('Generate')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('A new roll is ready');
    expect(document.activeElement?.textContent).toBe('Your last roll');
    // The old result can still be read until the next roll.
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
  });

  it('keeps asking if the host is not there yet or still says it is the same day', async () => {
    const host = fakeSource(`${DAY}T23:59:58Z`);
    await start(host, fakeStore([record('QUEEN', DAY)]));
    host.setOffline(true);
    await wait(4000);
    expect(screen.queryByRole('button', { name: 'Generate' })).toBeNull();
    host.setOffline(false);
    host.setTime(`${DAY}T23:59:50Z`);
    await wait(5000);
    expect(screen.queryByRole('button', { name: 'Generate' })).toBeNull();
    await wait(6000);
    expect(button('Generate')).toBeTruthy();
  });

  it('rolls again after midnight', async () => {
    const save = fakeStore([record('BOATS', DAY)]);
    await start(fakeSource(`${DAY}T23:59:59Z`), save);
    await wait(1500);
    await press('Generate');
    await press('Skip');
    expect(save.rolls().map((roll) => roll.day)).toEqual([DAY, '2026-12-31']);
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(button('Write a poem')).toBeTruthy();
  });
});
