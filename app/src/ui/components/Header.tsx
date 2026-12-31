import { hrefFor, type Route } from '../router';
import { Icon } from './Icon';
import { Tile } from './Tile';

/** The changelog is reached from the about page. */
const LINKS: readonly { route: Exclude<Route, 'changelog'>; label: string }[] = [
  { route: 'today', label: 'Today' },
  { route: 'collection', label: 'Collection' },
  { route: 'history', label: 'History' },
  { route: 'about', label: 'About' },
  { route: 'settings', label: 'Settings' },
];

/** Marks the open page, or the one it is reached from. */
function currentMark(link: Route, route: Route) {
  if (link === route) return 'page';
  return link === 'about' && route === 'changelog' ? 'true' : undefined;
}

export function Header({ route }: { route: Route }) {
  return (
    <header className="site-header">
      <a className="logo" href={hrefFor('today')} aria-label="RLGdl">
        <span className="tile-row tile-row-logo">
          {[...'RLG'].map((letter, i) => (
            <Tile key={i}>{letter}</Tile>
          ))}
        </span>
        <span aria-hidden="true">dl</span>
      </a>
      <nav className="site-nav" aria-label="Main">
        <ul role="list">
          {LINKS.map((link) => (
            <li key={link.route}>
              <a href={hrefFor(link.route)} aria-current={currentMark(link.route, route)}>
                <Icon name={link.route} />
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
