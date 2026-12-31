import { useSyncExternalStore } from 'react';

const ROUTES = ['today', 'collection', 'history', 'about', 'changelog', 'settings'] as const;
export type Route = (typeof ROUTES)[number];

export function parseRoute(hash: string): Route {
  const name = /^#\/([^/?]*)\/?(?:\?.*)?$/.exec(hash)?.[1];
  return ROUTES.find((route) => route === name) ?? 'today';
}

export function hrefFor(route: Route): string {
  return route === 'today' ? '#/' : `#/${route}`;
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, () => parseRoute(window.location.hash));
}
