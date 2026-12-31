import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..', '..', '..');
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const { version } = JSON.parse(readFileSync(join(root, 'app', 'package.json'), 'utf8')) as {
  version: string;
};

/** Every release heading, newest first, as [version, date]. */
const releases = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/gm)].map(
  ([, number, date]) => [number, date] as const,
);

/** Negative when a is older than b, positive when newer, zero when the same. */
function compareVersions(a: number[], b: number[]): number {
  for (let part = 0; part < 3; part++) {
    const difference = (a[part] ?? 0) - (b[part] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

describe('changelog', () => {
  it('has a newest entry that matches the app version', () => {
    expect(releases[0]?.[0]).toBe(version);
  });

  it('records 1.1.0 on its release date', () => {
    expect(releases[0]).toEqual(['1.1.0', '2026-12-31']);
  });

  it('ends with the initial release', () => {
    expect(releases.at(-1)).toEqual(['1.0.0', '2026-12-31']);
  });

  it('lists versions from newest to oldest', () => {
    for (let index = 1; index < releases.length; index++) {
      const newer = (releases[index - 1]?.[0] ?? '').split('.').map(Number);
      const older = (releases[index]?.[0] ?? '').split('.').map(Number);
      expect(compareVersions(newer, older), older.join('.')).toBeGreaterThan(0);
    }
  });
});
