import { hrefFor, type Route } from '../router';
import { Icon } from './Icon';
import { Tile } from './Tile';

const LINKS: readonly { route: Route; label: string }[] = [
  { route: 'today', label: 'Today' },
  { route: 'collection', label: 'Collection' },
  { route: 'history', label: 'History' },
  { route: 'about', label: 'About' },
  { route: 'settings', label: 'Settings' },
];

export function Header({ route }: { route: Route }) {
  return (
    <header className="site-header">
      <a className="logo" href={hrefFor('today')} aria-label="RLGdle">
        <span className="tile-row tile-row-logo">
          {[...'RLG'].map((letter, i) => (
            <Tile key={i}>{letter}</Tile>
          ))}
        </span>
        <span aria-hidden="true">dle</span>
      </a>
      <nav className="site-nav" aria-label="Main">
        <ul role="list">
          {LINKS.map((link) => (
            <li key={link.route}>
              <a href={hrefFor(link.route)} aria-current={link.route === route ? 'page' : undefined}>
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
