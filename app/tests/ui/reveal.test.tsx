// @vitest-environment jsdom
import { act, fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayError } from '../../src/play';
import { button, DAY, goTo, press, preferReducedMotion, setUpApp, start, wait } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

describe('rolling', () => {
  it('reveals the letters, then the badges, then announces the result once', async () => {
    const save = fakeStore();
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    await press('Generate');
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

  it('hides the spinning letters from assistive technology', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Generate');
    await wait(1500);
    expect(document.querySelector('.tile[data-state="next"]')!.closest('[aria-hidden="true"]')).toBeTruthy();
    expect(button('Skip').closest('[aria-hidden]')).toBeNull();
  });

  it('can be skipped at any point', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Generate');
    await wait(800);
    await press('Skip');
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('You rolled');
  });

  it('shows the result at once with reduced motion', async () => {
    preferReducedMotion();
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Generate');
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('You rolled');
  });

  it('is finished when the player comes back from another page', async () => {
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore());
    await press('Generate');
    await wait(1000);
    await goTo('#/history');
    await goTo('#/');
    expect(screen.getByRole('img', { name: 'Q U E E N' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
  });

  it('rolls once however fast Generate is pressed', async () => {
    const save = fakeStore();
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    const generate = button('Generate');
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
    await press('Generate');
    await wait(3000);
    expect([...document.querySelectorAll('.before .tile')].map((tile) => tile.textContent)).toEqual(Array(5).fill('?'));
    fail(new PlayError('storage'));
    await wait();
    expect(screen.getByRole('alert').textContent).toBe(
      "Your browser is blocking saved data, so your roll can't be kept. Allow it and try again.",
    );
  });

  it('explains when the host is out of reach, then works again', async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    await start(host, fakeStore());
    host.setOffline(true);
    await press('Generate');
    expect(screen.getByRole('alert').textContent).toBe("Can't roll right now. Check your connection and try again.");
    host.setOffline(false);
    await press('Generate');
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
  const show = async (letters: string) => start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record(letters, DAY)]));

  it('suggests the word a typo was close to', async () => {
    await show('QUEEM');
    expect(screen.getAllByText((_, node) => node?.className === 'badge-note' && node.textContent === 'Did you mean QUEEN?').length).toBeGreaterThan(0);
  });

  it('says which word a reversed roll spells', async () => {
    await show('NEEUQ');
    expect(document.body.textContent).toContain('Backwards, it’s QUEEN.');
  });
});
