import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { App } from '../../src/ui/App';
import { dropDraft } from '../../src/ui/state/poemDraft';
import { fakeSource, fakeStore } from './fakes';


export const DAY = '2026-12-30';
let reducedMotion = false;
/** Turns the reduced motion preference on for the current test. */
export const preferReducedMotion = () => {
  reducedMotion = true;
};

/** Lets promises settle and moves every timer on. */
export const wait = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
export const button = (name: string | RegExp) => screen.getByRole('button', { name });
export const press = async (name: string | RegExp) => {
  fireEvent.click(button(name));
  await wait();
};
export const goTo = async (hash: string) => {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  await wait();
};

export async function start(host: ReturnType<typeof fakeSource>, save: ReturnType<typeof fakeStore>) {
  render(<App source={host.source} store={save.store} />);
  await wait();
}

/** Call once at the top of a test file that renders the app. */
export function setUpApp() {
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
    dropDraft();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
}
