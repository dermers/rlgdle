// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DAY, press, setUpApp, start } from './appHarness';
import { fakeSource, fakeStore, record } from './fakes';

setUpApp();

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
