/**
 * A ref for a button that disappears when it is pressed. If it had focus, focus goes to whatever is
 * marked `data-takes-focus` next, so it never falls to the page body. Focus anywhere else is left alone.
 */
export function handOffFocus(button: HTMLElement | null): () => void {
  return () => {
    if (!button || document.activeElement !== button) return;
    queueMicrotask(() => {
      if (document.activeElement !== document.body) return;
      document.querySelector<HTMLElement>('[data-takes-focus]')?.focus({ preventScroll: true });
    });
  };
}
