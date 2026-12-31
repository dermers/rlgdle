import markdown from '../../../../CHANGELOG.md?raw';
import { parseChangelog } from '../changelog';
import { formatDay } from '../format';
import { hrefFor } from '../router';

const RELEASES = parseChangelog(markdown);

export function Changelog() {
  return (
    <div className="changelog">
      <header className="page-head">
        <h1 tabIndex={-1}>Changelog</h1>
      </header>
      {RELEASES.map(({ version, date, groups }) => (
        <section key={version}>
          <h2>
            <time dateTime={date}>{formatDay(date)}</time> <small>Version {version}</small>
          </h2>
          {groups.map(({ name, items }) => (
            <div key={name}>
              <h3>{name}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
      <p className="page-links">
        <a href={hrefFor('about')}>How to play</a>
      </p>
    </div>
  );
}
