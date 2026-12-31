import type { DayKey } from '../play';

export interface Release {
  version: string;
  date: DayKey;
  /** Such as "Added", with its lines. */
  groups: { name: string; items: string[] }[];
}

/** Reads the headings and bullet points of CHANGELOG.md. Its tests make sure nothing else is in there. */
export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  for (const line of markdown.split('\n')) {
    const release = /^## \[(.+)\] - (\S+)$/.exec(line);
    if (release) releases.push({ version: release[1]!, date: release[2] as DayKey, groups: [] });
    else if (line.startsWith('### ')) releases.at(-1)?.groups.push({ name: line.slice(4), items: [] });
    else if (line.startsWith('- ')) releases.at(-1)?.groups.at(-1)?.items.push(line.slice(2));
  }
  return releases;
}
