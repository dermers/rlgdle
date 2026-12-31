import { useCallback, useEffect, useRef, useState } from 'react';
import type { RollRecord, RollSource, SaveStore } from '../play';
import { Header } from './components/Header';
import { formatNumber, plural } from './format';
import { useRoute, type Route } from './router';
import { About } from './screens/About';
import { Changelog } from './screens/Changelog';
import { Collection } from './screens/Collection';
import { History } from './screens/History';
import { Settings } from './screens/Settings';
import { Today } from './screens/Today';
import { useGame, type Game } from './state/useGame';
import { percentileText, TIER_NAMES } from './tiers';

const TITLES: Record<Route, string> = {
  today: 'RLGdl',
  collection: 'Collection | RLGdl',
  history: 'History | RLGdl',
  about: 'How to play | RLGdl',
  changelog: 'Changelog | RLGdl',
  settings: 'Settings | RLGdl',
};
const TOAST_MS = 3200;
/** Long enough to be read out. After that it would only be clutter at the end of the page. */
const ANNOUNCEMENT_MS = 10_000;

export function App({ source, store }: { source: RollSource; store: SaveStore }) {
  const route = useRoute();
  const game = useGame(source, store);
  const main = useRef<HTMLElement>(null);
  const [announcement, setAnnouncement] = useState('');
  const [toast, setToast] = useState<string>();

  useRouteChange(route, main, setAnnouncement);
  useResultAnnouncement(game, route, setAnnouncement);

  useEffect(() => {
    if (announcement === '') return;
    const timer = setTimeout(() => setAnnouncement(''), ANNOUNCEMENT_MS);
    return () => clearTimeout(timer);
  }, [announcement]);

  const { phase, finishReveal } = game;
  useEffect(() => {
    if (phase === 'revealing' && route !== 'today') finishReveal();
  }, [phase, route, finishReveal]);

  const notify = useCallback((message: string) => {
    setToast(message);
    setAnnouncement(message);
  }, []);
  useEffect(() => {
    if (toast === undefined) return;
    const timer = setTimeout(() => {
      setToast(undefined);
      setAnnouncement('');
    }, TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className="app" data-room={route === 'today' && phase === 'done' ? game.record?.tier : undefined}>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <Header route={route} />
      <main id="main" ref={main} tabIndex={-1} data-route={route}>
        {route === 'today' && <Today game={game} notify={notify} />}
        {route === 'collection' && <Collection save={game.save} />}
        {route === 'history' && <History save={game.save} />}
        {route === 'about' && <About />}
        {route === 'changelog' && <Changelog />}
        {route === 'settings' && <Settings />}
      </main>
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
      {toast && (
        <p className="toast" aria-hidden="true">
          {toast}
        </p>
      )}
    </div>
  );
}

/** After following a link, start at the top of the new page, with focus on its heading. */
function useRouteChange(route: Route, main: React.RefObject<HTMLElement | null>, announce: (text: string) => void) {
  const shown = useRef(route);
  useEffect(() => {
    document.title = TITLES[route];
    if (shown.current === route) return;
    shown.current = route;
    announce('');
    window.scrollTo(0, 0);
    const heading = main.current?.querySelector<HTMLElement>('h1[tabindex]');
    (heading ?? main.current)?.focus({ preventScroll: true });
  }, [route, main, announce]);
}

/** Reads a new result out once, when it is finished. A result that was already there stays quiet. */
function useResultAnnouncement({ phase, record }: Game, route: Route, announce: (text: string) => void) {
  const pending = useRef(false);
  useEffect(() => {
    if (phase === 'rolling') {
      pending.current = true;
      announce('');
    } else if (phase === 'done' && record && pending.current) {
      pending.current = false;
      if (route === 'today') announce(describeRoll(record));
    } else if (phase === 'ready') {
      pending.current = false;
    }
  }, [phase, record, route, announce]);
}

function describeRoll({ letters, tier, percentile, ep, badges }: RollRecord): string {
  const spelled = [...letters].join(' ');
  return `You rolled ${spelled}. ${TIER_NAMES[tier]}, ${percentileText(percentile).toLowerCase()}. ${formatNumber(ep)} EP from ${plural(badges.length, 'badge')}.`;
}
