# Engineering rules

## Boundaries

| Folder | Holds | May import |
|---|---|---|
| `app/src/game/` | Pure rules and scoring | Nothing from the DOM, React, `play` or `ui` |
| `app/src/play/` | Roll, saves, poem, share text | `game` |
| `app/src/ui/` | React screens and styles | `game`, `play` |
| `app/src/generated/` | Built data. Never edit by hand | |
| `app/scripts/` | Build and data scripts | `game` |

- TypeScript is strict.
- Runtime dependencies are `react`, `react-dom` and `@fontsource*` packages only. Ask before adding another.
- The site lives at https://rlgdl.com/, under the base path `/`, and uses hash routes.

## Tests

- Game and play logic: write the test first.
- Unit tests are in `app/tests/`, mirroring `src/`. Browser tests are in `app/tests/e2e/`.
- Tests that need blocked terms decode them at run time and never print them.
- Use seeded randomness so failures repeat.

Before calling work done, run in `app/`:

```
npm run typecheck
npm test
npm run data -- --check
npm run build
npm run test:e2e
```

## Ruleset version

`RULESET_VERSION` lives in `app/src/game/index.ts`. After the first release, raise it when a change can alter which rolls are allowed or how any roll scores:

- a badge added, removed or changed
- a word, blocked or excluded list change
- a change to EP, tiers or percentiles

Do not raise it for looks, copy or poem words that leave scores alone.

Then run `npm run data` and commit the generated files. Old saved rolls keep their own values. A change to the shape of the save needs a new schema number and a way to read the old one.

## Site version

The site version is `version` in `app/package.json`. Each release has an entry in `CHANGELOG.md`, which the changelog page shows to players. Raise it by:

- minor for new features or badges
- patch for fixes
- major for a break with old saves

The site version and `RULESET_VERSION` are separate. The site version says what changed. The ruleset says which rolls are allowed and how they score.

## Replacing with a server

The interfaces are in `app/src/play/types.ts`.

| Interface | Now | Later |
|---|---|---|
| `RollSource` | Day from the web host's `Date` header, letters from browser randomness | A server that decides the day and the roll |
| `SaveStore` | `localStorage` | An account |

- Screens and play logic use only these interfaces.
- `game` has no browser dependencies, so a server can run the same rules, including the blocked check.
- Decide in design what happens to rolls already saved on a device.

Swapping the two interfaces is not enough on its own. A server also changes these:

- **Rolling and saving.** Today the browser scores the roll, then hands the result to `commitRoll`, EP included. A leaderboard can't trust that. The server must roll, score and save in one step, so replace `rollToday()`, which already returns `{ record, fresh }`.
- **Errors.** `PlayError` has only `offline` and `storage`, and the storage message blames the browser. Being signed out or refused needs its own code and wording.
- **Poems.** The server must run `isAllowedPoem` too. It is in `play/poem.ts` and runs in Node.
- **Changing user.** Screens keep the save and the current reveal in memory. Remount `App` with a `key` when someone signs in or out.
- **Old tabs.** A server with newer rules can send badges an open tab doesn't know. Take their tier from the saved EP with `earnedTier`.
- **Local-only details.** `recovered` and `schema: 1` describe the save on a device, not an account.
- **New features.** Accounts and the leaderboard need interfaces of their own.

## Deployment

GitHub Actions checks every change. It deploys to GitHub Pages from `main` after the checks pass. Workflows are in `.github/workflows/`.
