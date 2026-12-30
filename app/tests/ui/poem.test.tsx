// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayError } from '../../src/play';
import { button, DAY, press, setUpApp, start } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

describe('poem editor', () => {
  const open = async (save = fakeStore([record('QUEEN', DAY)])) => {
    await start(fakeSource(`${DAY}T10:00:00Z`), save);
    await press('Write a poem');
    return save;
  };
  const draft = () => document.querySelector('.poem-draft')!.textContent;
  const word = (name: string) => within(screen.getByRole('dialog')).getByRole('button', { name });
  const disabled = (name: string) => word(name).getAttribute('aria-disabled') === 'true';

  it('adds, removes and clears words, and lets each copy be used once', async () => {
    await open();
    expect(disabled('comma')).toBe(true);
    await press('the');
    await press('the');
    while (!disabled('queen')) await press('queen');
    const full = draft();
    await press('queen');
    expect(draft()).toBe(full);
    expect(disabled('the')).toBe(false);
    await press('Remove last');
    expect(disabled('queen')).toBe(false);
    await press('Clear');
    expect(draft()).toBe('Tap a word to begin');
  });

  it('stops at twelve words', async () => {
    await open();
    for (let i = 0; i < 14; i += 1) await press('the');
    expect(draft()).toBe(Array(12).fill('the').join(' '));
    expect(screen.getByText('12 of 12 words')).toBeTruthy();
    expect(disabled('full stop')).toBe(false);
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
    expect(within(screen.getByRole('dialog')).getByRole('alert').textContent).toContain("couldn't be saved");
  });
});
