import type { Tier } from '../../game';
import { Tile } from '../components/Tile';
import { TIER_NAMES } from '../tiers';

const TIERS: readonly { tier: Tier; roll: string; badge: string }[] = [
  { tier: 'mythic', roll: 'Top 1%', badge: 'Under 0.001%' },
  { tier: 'legendary', roll: 'Top 5%', badge: '0.001% to 0.01%' },
  { tier: 'epic', roll: 'Top 10%', badge: '0.01% to 0.1%' },
  { tier: 'rare', roll: 'Top 25%', badge: '0.1% to 1%' },
  { tier: 'uncommon', roll: 'Top 50%', badge: '1% to 10%' },
  { tier: 'common', roll: 'Bottom 50%', badge: 'Over 10%' },
  { tier: 'scrap', roll: 'Bottom 1%', badge: 'None' },
];

export function About() {
  return (
    <div className="about">
      <header className="page-head">
        <h1 tabIndex={-1}>How to play</h1>
      </header>
      <ol>
        <li>Press Generate. You get five random letters, once a day.</li>
        <li>Every pattern in your letters earns a badge: words, pairs, runs, keyboard slides and more.</li>
        <li>Each badge is worth EP. The rarer the badge, the more it’s worth.</li>
        <li>Write a short poem with words from your badges, then share your roll.</li>
      </ol>
      <p>
        Spelling a real word is worth a lot. Getting close counts too: one letter off beats two. A new roll is ready every
        day at midnight UTC.
      </p>

      <h2>What the tiers mean</h2>
      <p>A roll’s tier is how its EP ranks against every possible roll. A badge’s tier is how often it turns up.</p>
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

      <p className="credit">
        RLGdle is inspired by <a href="https://www.rngdle.com/">RNGdle</a>, which rolls a number instead.
      </p>
    </div>
  );
}
