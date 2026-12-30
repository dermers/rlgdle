// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayError } from '../../src/play';
import { button, DAY, goTo, press, setUpApp, start } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

describe('poem editor', () => {
  const open = async (save = fakeStore([record('QUEEN', DAY)])) => {
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    await press('Write a poem');
    return save;
  };
  const dialog = () => within(screen.getByRole('dialog'));
  const draft = () => [...document.querySelectorAll('.poem-draft button')].map((word) => word.textContent).join(' ');
  const word = (name: string) => dialog().getByRole('button', { name });
  const disabled = (name: string) => word(name).getAttribute('aria-disabled') === 'true';
  const hand = () =>
    [...dialog().getByRole('heading', { name: 'From your badges' }).closest('section')!.querySelectorAll('.word')].map(
      (button) => button.textContent!,
    );

  it('adds, removes and clears words, and lets each be used once', async () => {
    await open();
    expect(disabled('comma')).toBe(true);
    await press('the');
    await press('the');
    await press('queen');
    await press('queen');
    expect(draft()).toBe('the the queen');
    expect(disabled('queen')).toBe(true);
    expect(disabled('the')).toBe(false);
    await press('Remove last');
    expect(disabled('queen')).toBe(false);
    await press('Clear');
    expect(draft()).toBe('');
    expect(document.querySelector('.poem-placeholder')!.textContent).toBe('Tap a word to begin');
  });

  it('takes back a word when it is tapped, with any punctuation it leaves stranded', async () => {
    await open();
    for (const name of ['the', 'comma', 'queen', 'period']) await press(name);
    expect(dialog().getByText('Tap a word to take it back.')).toBeTruthy();
    await press('Remove queen');
    expect(draft()).toBe('the ,');
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Remove comma');
    await press('Remove the');
    expect(draft()).toBe('');
    // Focus must not fall out of the editor when the last word goes.
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(screen.getByRole('dialog'));
  });

  it('reads the poem out as it changes', async () => {
    await open();
    await press('the');
    await press('queen');
    await press('period');
    expect(document.querySelector('dialog [aria-live]')!.textContent).toBe('the queen.');
  });

  it('puts the words in the letters first, once each', async () => {
    await open();
    const titles = dialog().getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent);
    expect(titles).toEqual(['In your letters', 'From your badges', 'Little words']);
    expect(dialog().getAllByRole('button', { name: 'queen' })).toHaveLength(1);
  });

  it('deals twelve words at a time, and can show them all', async () => {
    await open();
    const first = hand();
    expect(first).toHaveLength(12);
    await press('New words');
    expect(hand()).toHaveLength(12);
    expect(hand().filter((name) => first.includes(name))).toEqual([]);
    await press('Show all');
    expect(hand().length).toBeGreaterThan(24);
    expect(screen.queryByRole('button', { name: 'New words' })).toBeNull();
    await press('Show fewer');
    expect(hand()).toHaveLength(12);
  });

  it('stops at twelve words', async () => {
    await open();
    for (let i = 0; i < 14; i += 1) await press('the');
    expect(draft()).toBe(Array(12).fill('the').join(' '));
    expect(screen.getByText('12 of 12 words')).toBeTruthy();
    expect(disabled('period')).toBe(false);
  });

  it('saves, shows the poem and says so', async () => {
    const save = await open();
    await press('the');
    await press('queen');
    await press('Save');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(save.rolls()[0]!.poem).toEqual(['the', 'queen']);
    expect(document.querySelector('blockquote')!.textContent).toBe('the queen');
    expect(screen.getByRole('status').textContent).toBe('Poem saved');
    expect(button('Edit your poem')).toBeTruthy();
  });

  it('keeps the draft when closed, and when saving fails', async () => {
    const save = await open();
    save.store.setPoem = () => Promise.reject(new PlayError('storage'));
    await press('the');
    await press('Close');
    await press('Write a poem');
    expect(draft()).toBe('the');
    await press('Save');
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(draft()).toBe('the');
    expect(within(screen.getByRole('dialog')).getByRole('alert').textContent).toBe('Your poem couldn’t be saved. Try again.');
  });

  it('keeps the draft while the player looks at another page', async () => {
    await open();
    await press('the');
    await press('queen');
    await press('Close');
    await goTo('#/history');
    await goTo('#/');
    await press('Write a poem');
    expect(draft()).toBe('the queen');
    await press('Save');
    await press('Edit your poem');
    await press('Clear');
    await press('Save');
    await press('Write a poem');
    expect(draft()).toBe('');
  });

  it('keeps the draft and explains when the host is out of reach', async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    const save = fakeStore([record('QUEEN', DAY)]);
    await start(host, save);
    await press('Write a poem');
    await press('the');
    host.setOffline(true);
    await press('Save');
    expect(dialog().getByRole('alert').textContent).toBe('Can’t save right now. Check your connection and try again.');
    expect(draft()).toBe('the');
    expect(save.rolls()[0]!.poem).toEqual([]);
    host.setOffline(false);
    await press('Save');
    expect(save.rolls()[0]!.poem).toEqual(['the']);
  });

  it('refuses once the day is over, and offers the new roll', async () => {
    const host = fakeSource(`${DAY}T10:00:00Z`);
    const save = fakeStore([record('QUEEN', DAY)]);
    await start(host, save);
    await press('Write a poem');
    await press('the');
    host.setTime('2026-12-31T08:00:00Z');
    await press('Save');
    expect(save.rolls()[0]!.poem).toEqual([]);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button(/^(Generate|Roll)$/)).toBeTruthy();
  });
});
