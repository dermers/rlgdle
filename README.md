# RLGdl

A daily letter game, inspired by [RNGdle](https://www.rngdle.com/). Play at https://rlgdl.com/.

You get one roll of five letters a day (UTC). The roll earns badges for its patterns: real words, near words, pairs, runs, keyboard shapes and more. Rarer badges are worth more EP. You can write a short poem from the words you earned and share the result.

It is front-end only. There are no accounts, and your rolls are saved on your own device.

What has changed in each release is in [CHANGELOG.md](CHANGELOG.md).

## Run it

You need Node 24 or later.

```
cd app
npm ci
npm run dev
```

Open the address Vite prints. The site is served at the root, `/`.

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `app/dist/` |
| `npm run preview` | Serves the built site |
| `npm run typecheck` | Type checks |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests of the built site. Run `npm run build` first, and `npx playwright install` once |
| `npm run data` | Scores every allowed roll and rewrites the odds and ranking data |
| `npm run data -- --check` | Fails if the committed data is out of date |

## Deploy it

Pushing to `main` runs the checks in GitHub Actions and then deploys to GitHub Pages. In a new copy of the repo, switch Pages on once under Settings, Pages, with GitHub Actions as the source.

The custom domain, rlgdl.com, is set under Settings, Pages too.

A copy of the repo served from a project path, such as `https://<user>.github.io/<repo>/`, must change all of these. If the first three don't match, the tests fail and it never deploys:

- `app/vite.config.ts`: `base` becomes `/<repo>/`.
- `app/playwright.config.ts`: `url` ends in `/<repo>/`.
- `app/tests/e2e/support.ts`: the `pathname` in `fakeHost` becomes `/<repo>/`.
- `app/index.html`: `og:url` and `og:image` use the new address.
- `app/src/play/shareText.ts`: `SITE_URL` is the new address.
- `app/tests/play/shareText.test.ts` and `app/tests/e2e/share.spec.ts`: the expected address is the new one. In `share.spec.ts` it is a pattern, so write `/` as `\/` and `.` as `\.`.

## Change badges

1. Edit the definitions in `app/src/game/badges/`, one file per group. Finds and Jackpots are rows in `finds.ts` and `jackpots.ts`, and the words they look for are in `wordLists.ts`.
2. Give each badge its own name and emoji, a rule of one or two short sentences, and three to six different lowercase poem words.
3. Add a row to `app/tests/game/badgeExamples.ts`, in catalog order: rolls that earn the badge, then rolls that just miss.
4. Run `npm run data`, then `npm test`.
5. If the site has been released and scores can change, raise `RULESET_VERSION` in `app/src/game/index.ts`.

A badge that names a word it corrects to also needs a line in `WORD_NOTES`, in `app/src/ui/components/BadgeCard.tsx`. A new group also needs adding to `types.ts` and `badges/index.ts` in `app/src/game/`, and to `app/src/ui/groups.ts`.

A badge's ID is made from its name, and saved rolls refer to it. After release:

- To rename a badge, keep its old ID with `id`, or players lose it from their collection.
- Never reuse the ID of a removed badge.

## Change word lists

The animals, foods, names and other words that Finds badges look for are in `app/src/game/badges/wordLists.ts`. Edit them there, then run `npm run data` and `npm test`.

To block or exclude a word:

1. Add it in ROT13 to `blocked.rot13.txt` or `excluded.rot13.txt` in `app/data/`. You can encode one with `tr 'a-z' 'n-za-m'`. Do not write the plain word in code, commits or issues. A blocked term must have three to five letters.
2. In `app/`, run:

```
npx tsx scripts/prepare-words.ts
npm run data
npm test
```

3. Raise `RULESET_VERSION` in `app/src/game/index.ts` if the site has been released.

Do not edit `words.txt` or `everyday.txt` by hand. [app/data/README.md](app/data/README.md) describes every list and how to bring a word back.

## Project layout

The repo uses the Interpretable Context Methodology: the folders describe the work, for people and agents alike.

| Path | What it holds |
|---|---|
| `CLAUDE.md` | Map and naming rules. Start here |
| `CONTEXT.md` | Which task goes to which stage |
| `CHANGELOG.md` | Release history |
| `_config/` | Game rules, design system, voice, engineering rules |
| `shared/` | Review protocol |
| `stages/` | Design, plan, build, review, release. Each has instructions and outputs |
| `app/src/game/` | Rules and scoring |
| `app/src/play/` | Rolling, saves, poems, sharing |
| `app/src/ui/` | Screens |
| `app/data/` | Word lists. Language lists are in `app/data/languages/` |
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

- [RNGdle](https://www.rngdle.com/) inspired the game. RLGdl is a separate project and uses none of its name, logo, wording or artwork.
- Valid words come from [ENABLE](https://github.com/dolph/dictionary), which is public domain.
- Familiar words come from [SCOWL](http://wordlist.aspell.net/) 2020.12.07. Its notice is in [app/data/SCOWL-COPYRIGHT.txt](app/data/SCOWL-COPYRIGHT.txt).
- Spanish and French words come from [lorenbrichter/Words](https://github.com/lorenbrichter/Words), under CC0.
- Portuguese words come from [fserb/pt-br](https://github.com/fserb/pt-br), under the MIT License. Its notice is kept beside the list in `app/data/languages/` and ships with the site.
- German words come from [enz/german-wordlist](https://github.com/enz/german-wordlist), under CC0.
- The code is under the [MIT License](LICENSE).
