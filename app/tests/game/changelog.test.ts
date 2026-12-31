import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseChangelog } from '../../src/ui/changelog';

const root = join(__dirname, '..', '..', '..');
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const { version } = JSON.parse(readFileSync(join(root, 'app', 'package.json'), 'utf8')) as {
  version: string;
};

const entries = parseChangelog(changelog);
/** Every release, newest first, as [version, date]. */
const releases = entries.map((release) => [release.version, release.date] as const);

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

  it('puts every line on the page, with no markdown left showing', () => {
    const written = changelog.slice(changelog.indexOf('\n## ')).split('\n').filter((line) => line.trim() !== '');
    const shown = entries.flatMap(({ version: number, date, groups }) => [
      `## [${number}] - ${date}`,
      ...groups.flatMap(({ name, items }) => [`### ${name}`, ...items.map((item) => `- ${item}`)]),
    ]);
    expect(shown).toEqual(written);
    const items = entries.flatMap(({ groups }) => groups.flatMap((group) => group.items));
    expect(items.filter((item) => /[*_`[\]<>]|https?:/.test(item))).toEqual([]);
  });
});
