import { describe, expect, it, vi } from 'vitest';
import { shareRoll, type ShareDevice } from '../../src/ui/share';

const refuse = (name: string) => () => Promise.reject(new DOMException('no', name));

function device(over: Partial<ShareDevice>): ShareDevice {
  return { touch: false, share: undefined, copy: undefined, ...over };
}

describe('shareRoll', () => {
  it('uses the share sheet on touch devices', async () => {
    const share = vi.fn(() => Promise.resolve());
    const copy = vi.fn(() => Promise.resolve());
    expect(await shareRoll('hi', device({ touch: true, share, copy }))).toBe('shared');
    expect(share).toHaveBeenCalledWith('hi');
    expect(copy).not.toHaveBeenCalled();
  });

  it('copies elsewhere, even where a share sheet exists', async () => {
    const share = vi.fn(() => Promise.resolve());
    const copy = vi.fn(() => Promise.resolve());
    expect(await shareRoll('hi', device({ share, copy }))).toBe('copied');
    expect(share).not.toHaveBeenCalled();
  });

  it('does nothing when the sheet is cancelled', async () => {
    const copy = vi.fn(() => Promise.resolve());
    const outcome = await shareRoll('hi', device({ touch: true, share: refuse('AbortError'), copy }));
    expect(outcome).toBe('cancelled');
    expect(copy).not.toHaveBeenCalled();
  });

  it('falls back to copying when the sheet fails for another reason', async () => {
    const copy = vi.fn(() => Promise.resolve());
    expect(await shareRoll('hi', device({ touch: true, share: refuse('NotAllowedError'), copy }))).toBe('copied');
  });

  it('asks for manual copying when the clipboard is refused or missing', async () => {
    expect(await shareRoll('hi', device({ copy: refuse('NotAllowedError') }))).toBe('manual');
    expect(await shareRoll('hi', device({}))).toBe('manual');
  });
});
