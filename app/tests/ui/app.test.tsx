// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BADGES } from '../../src/game';
import { PlayError } from '../../src/play';
import { App } from '../../src/ui/App';
import { fakeSource, fakeStore, record } from './fakes';

const DAY = '2026-12-30';
let reducedMotion = false;

/** Lets promises settle and moves every timer on. */
const wait = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const press = async (name: string | RegExp) => {
  fireEvent.click(button(name));
  await wait();
};
const goTo = async (hash: string) => {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  await wait();
};

async function start(host: ReturnType<typeof fakeSource>, save: ReturnType<typeof fakeStore>) {
  render(<App source={host.source} store={save.store} />);
  await wait();
}

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion = false;
  window.location.hash = '';
  window.scrollTo = vi.fn();
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') && reducedMotion,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  // jsdom has neither of these.
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    disconnect() {}
  });
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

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
    reducedMotion = true;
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

describe('sharing', () => {
  const withClipboard = async (writeText: () => Promise<void>) => {
    vi.stubGlobal('navigator', { ...window.navigator, clipboard: { writeText } });
    await start(fakeSource(`${DAY}T10:00:00Z`), fakeStore([record('QUEEN', DAY)]));
    await press('Share');
  };

  it('says Copied only when it was', async () => {
    await withClipboard(() => Promise.resolve());
    expect(screen.getByRole('status').textContent).toContain('Copied');
  });

  it('shows the text, selected, when the clipboard is refused', async () => {
    await withClipboard(() => Promise.reject(new DOMException('no', 'NotAllowedError')));
    const field = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect(field.value).toContain('RLGdle 🎲 QUEEN');
    expect(document.activeElement).toBe(field);
    expect(field.selectionEnd - field.selectionStart).toBe(field.value.length);
    expect(document.body.textContent).not.toContain('Copied');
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
