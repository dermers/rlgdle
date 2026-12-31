import type { Tier } from '../../game';
import { Tile } from '../components/Tile';
import { hrefFor } from '../router';
import { TIER_NAMES } from '../tiers';

const TIERS: readonly { tier: Tier; roll: string; badge: string }[] = [
  { tier: 'mythic', roll: 'Top 1%', badge: 'Under 0.001%' },
  { tier: 'legendary', roll: 'Top 5%', badge: '0.001% to 0.01%' },
  { tier: 'epic', roll: 'Top 10%', badge: '0.01% to 0.1%' },
  { tier: 'rare', roll: 'Top 25%', badge: '0.1% to 1%' },
  { tier: 'uncommon', roll: 'Top 50%', badge: '1% to 10%' },
  { tier: 'common', roll: 'Rest of the bottom half', badge: 'Over 10%' },
  { tier: 'scrap', roll: 'Bottom 1%', badge: 'Never' },
];

export function About() {
  return (
    <div className="about">
      <header className="page-head">
        <h1 tabIndex={-1}>How to play</h1>
      </header>
      <ol>
        <li>Press Roll. You get five random letters, once a day.</li>
        <li>
          Patterns earn badges: words, pairs, runs, keyboard slides and more. Hidden words have to be side by side, left to
          right. Spanish, French, Portuguese and German words earn badges too. They’re spelled without accents.
        </li>
        <li>Each badge is worth EP, the game’s points. Rarer badges are worth more.</li>
        <li>Write a short poem with words from your badges, then share your roll.</li>
      </ol>
      <p>
        Spelling a real word is worth a lot. Getting close counts too: one change away beats two. A change
        means adding, removing or replacing a letter, or swapping two neighbors. A new roll is ready every day at midnight UTC.
      </p>

      <h2>What the tiers mean</h2>
      <p>
        A roll’s tier is how its EP ranks against every possible roll. A badge’s tier is how rare it is. The percent is the
        share of rolls that earn it.
      </p>
      {/* Focusable so that it can be scrolled by keyboard when large text makes it too wide. */}
      <div className="table-scroll" role="region" aria-label="Tiers" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Tier</th>
              <th scope="col">Rolls</th>
              <th scope="col">Badges</th>
            </tr>
          </thead>
          <tbody>
            {TIERS.map(({ tier, roll, badge }) => (
              <tr key={tier} data-tier={tier}>
                <th scope="row">
                  <Tile tier={tier}>{TIER_NAMES[tier].charAt(0)}</Tile>
                  {TIER_NAMES[tier]}
                </th>
                <td>{roll}</td>
                <td>{badge}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="credit">
        RLGdl is inspired by <a href="https://www.rngdle.com/">RNGdle</a>, which rolls a number instead.
      </p>
      <p className="page-links">
        <a href={hrefFor('changelog')}>Changelog</a>
      </p>
    </div>
  );
}
