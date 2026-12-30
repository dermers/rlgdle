# RLGdle

A daily letter game, inspired by [RNGdle](https://www.rngdle.com/). Play at https://dermers.github.io/rlgdle/.

You get one roll of five letters a day (UTC). The roll earns badges for its patterns: real words, near words, pairs, runs, keyboard shapes and more. Rarer badges are worth more EP. You can write a short poem from the words you earned and share the result.

It is front-end only. There are no accounts, and your rolls are saved on your own device.

## Run it

You need Node 24 or later.

```
cd app
npm ci
npm run dev
```

Open the address Vite prints. The site is served under `/rlgdle/`.

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `app/dist/` |
| `npm run preview` | Serves the built site |
| `npm run typecheck` | Type checks |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests. Run `npx playwright install` once first |
| `npm run data` | Scores every allowed roll and rewrites the odds and ranking data |
| `npm run data -- --check` | Fails if the committed data is out of date |

## Deploy it

Pushing to `main` runs the checks in GitHub Actions and then deploys to GitHub Pages. In a new copy of the repo, switch Pages on once under Settings, Pages, with GitHub Actions as the source.

## Change badges

1. Edit the badge definitions in `app/src/game/`. Each has a rule, the tiles it highlights, a name, an emoji and poem words.
2. Add or update tests in `app/tests/game/`: one roll that earns it and one near miss.
3. Run `npm run data`, then `npm test`.
4. If the site has been released and scores can change, raise `RULESET_VERSION`.

Never reuse the ID of a removed badge. Saved rolls still refer to it.

## Change word lists

[app/data/README.md](app/data/README.md) describes each list. `words.txt` and `everyday.txt` are built from source lists, so hand edits to them are lost on the next rebuild.

To block or exclude a word, add it in ROT13 to `blocked.rot13.txt` or `excluded.rot13.txt`. You can encode one with `tr 'a-z' 'n-za-m'`. Do not write the plain word in code, commits or issues.

Then, in `app/`:

```
npx tsx scripts/prepare-words.ts <enable1.txt> <scowl final folder>
npm run data
npm test
```

Get the two source lists from the links under Credits. Raise `RULESET_VERSION` if the site has been released.

## Project layout

The repo uses the Interpretable Context Methodology: the folders describe the work, for people and agents alike.

| Path | What it holds |
|---|---|
| `CLAUDE.md` | Map and naming rules. Start here |
| `CONTEXT.md` | Which task goes to which stage |
| `_config/` | Game rules, design system, voice, engineering rules |
| `shared/` | Review protocol |
| `stages/` | Design, plan, build, review, release. Each has instructions and outputs |
| `app/src/game/` | Rules and scoring |
| `app/src/play/` | Rolling, saves, poems, sharing |
| `app/src/ui/` | Screens |
| `app/data/` | Word lists |
| `.github/workflows/` | Checks and deployment |

To add a feature, start at `CONTEXT.md` and follow the stages.

## Limits of one roll a day

The rule is kept on your device, so it stops ordinary rerolls only: refreshing, a second tab, the back button or changing the device clock. It does not stop:

- private windows
- other browsers or devices
- clearing site data
- developer tools

Safari may also delete saved data after about a week without a visit. The site asks the browser to keep it, which lowers the risk but does not remove it.

Fixing this needs a server. The site does not mention any of it.

## Planned later

- Accounts and a database
- A leaderboard
- A server-controlled roll

## Credits and licences

- [RNGdle](https://www.rngdle.com/) inspired the game. RLGdle is a separate project and uses none of its name, logo, wording or artwork.
- Valid words come from [ENABLE](https://github.com/dolph/dictionary), which is public domain.
- Familiar words come from [SCOWL](http://wordlist.aspell.net/) 2020.12.07. Its notice is in [app/data/SCOWL-COPYRIGHT.txt](app/data/SCOWL-COPYRIGHT.txt).
- The code is under the [MIT License](LICENSE).
