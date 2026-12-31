import { describe, expect, it } from 'vitest';
import { hrefFor, parseRoute } from '../../src/ui/router';

describe('parseRoute', () => {
  it.each([
    ['', 'today'],
    ['#', 'today'],
    ['#/', 'today'],
    ['#/collection', 'collection'],
    ['#/collection/', 'collection'],
    ['#/history', 'history'],
    ['#/about', 'about'],
    ['#/changelog', 'changelog'],
    ['#/settings?from=menu', 'settings'],
    ['#/nope', 'today'],
    ['#/constructor', 'today'],
    ['#collection-list', 'today'],
  ])('%s shows %s', (hash, route) => {
    expect(parseRoute(hash)).toBe(route);
  });

  it('round-trips every link', () => {
    for (const route of ['today', 'collection', 'history', 'about', 'changelog', 'settings'] as const) {
      expect(parseRoute(hrefFor(route))).toBe(route);
    }
  });
});
