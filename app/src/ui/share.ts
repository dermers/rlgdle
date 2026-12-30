export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'manual';

/** What the player's device can do. Passed in so each outcome can be tested. */
export interface ShareDevice {
  touch: boolean;
  share: ((text: string) => Promise<void>) | undefined;
  copy: ((text: string) => Promise<void>) | undefined;
}

export function thisDevice(): ShareDevice {
  return {
    touch: window.matchMedia('(pointer: coarse)').matches,
    share: typeof navigator.share === 'function' ? (text) => navigator.share({ text }) : undefined,
    copy: navigator.clipboard ? (text) => navigator.clipboard.writeText(text) : undefined,
  };
}

/** 'manual' means nothing was copied and the player should be shown the text to copy. */
export async function shareRoll(text: string, device: ShareDevice = thisDevice()): Promise<ShareOutcome> {
  if (device.touch && device.share) {
    try {
      await device.share(text);
      return 'shared';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
    }
  }
  if (!device.copy) return 'manual';
  try {
    await device.copy(text);
    return 'copied';
  } catch {
    return 'manual';
  }
}
