const LOCK_NAME = 'rlgdle.play';

let lastInThisTab: Promise<unknown> = Promise.resolve();

/**
 * Runs one save-changing task at a time, across tabs where Web Locks are available and within this
 * tab otherwise. Not re-entrant: a task must not call this again.
 */
export async function withPlayLock<T>(task: () => Promise<T>): Promise<T> {
  const locks = globalThis.navigator?.locks;
  if (!locks) return queueInThisTab(task);

  let started = false;
  try {
    return await locks.request(LOCK_NAME, () => {
      started = true;
      return task();
    });
  } catch (error) {
    if (started) throw error; // the task failed, not the lock
    return queueInThisTab(task);
  }
}

function queueInThisTab<T>(task: () => Promise<T>): Promise<T> {
  const result = lastInThisTab.then(task);
  lastInThisTab = result.catch(() => undefined);
  return result;
}
