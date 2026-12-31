# Custom domain and new name: plan

**Status:** requested by the owner. **Date:** 2026-12-31.

Serve the site at https://rlgdl.com/ (no "www.") through GitHub Pages, and call it RLGdl everywhere on the site. The owner has already set up DNS.

There is no separate design file: the request settles what to build. Decisions the owner did not make are marked **(call)**.

## Global Constraints

- The name is `RLGdl` where it was `RLGdle`, and `rlgdl` where it was `rlgdle`. In the logo it is the tiles R, L, G followed by `dl`.
- The site's address is exactly `https://rlgdl.com/`. No "www.", and no path before the hash.
- Nothing the site serves contains the old name in any capitals: page text, titles, meta tags, share text, storage keys, lock names, images.
- `RNGdle` and `https://www.rngdle.com/` name another game. They stay.
- Rules, scores and `RULESET_VERSION` do not change. Generated data does not change.
- No new dependencies.
- Storage keys are renamed with no code to read the old ones. **(call)** A new address is a new origin, so no browser has old keys there and such code could never run.
- Finished stage outputs with the slug `rlgdle` stay as they are, because they record the first release. The GitHub repository keeps its name. **(call)**
- No `CNAME` file. **(call)** Pages ignores it when GitHub Actions deploys; the domain is a repository setting.

## Task 1: Name, address and base path

**Files:** everything `git grep -il rlgdle` lists outside `stages/`, plus the logo in `app/src/ui/components/Header.tsx`. Not `app/public/`.

- [ ] Tests first: change the expected name, address, storage keys and path in `app/tests/`, and watch the unit tests fail. Add a unit check that the header logo reads `RLGdl`: tiles R, L, G, then `dl`, with `aria-label` `RLGdl`.
- [ ] `app/vite.config.ts`: `base` becomes `/`. `app/playwright.config.ts` and `app/tests/e2e/support.ts` follow.
- [ ] `app/src/play/shareText.ts`: `SITE_URL` becomes `https://rlgdl.com/`.
- [ ] `app/index.html`: title, `og:site_name`, `og:title`, `og:url` (`https://rlgdl.com/`), `og:image` (`https://rlgdl.com/social.png`), image alt, noscript, theme key. The theme key must match `THEME_KEY` in `app/src/ui/theme.ts`.
- [ ] Rename the storage keys, backup key, theme key and lock name. Change the page titles, header, About page and the Meet the Maker rule in `jackpots.ts`.
- [ ] `app/package.json` and `app/package-lock.json`: the package name.
- [ ] Docs: `README.md`, `CLAUDE.md` and `_config/engineering.md` give the new name, address and base path. In `CLAUDE.md`, the sentence saying the first slug is `rlgdle` stays, because it is still true. `CONTEXT.md` keeps its slug example for the same reason. In the README's "Deploy it", add that the custom domain is set under Settings, Pages, and that a copy of the repo served from a project path needs its own `base` and address.
- [ ] Run every check in `_config/engineering.md`, then search `app/dist/` for the old name in any capitals.

## Task 2: Social preview image

**Files:** `app/public/social.png` only.

- [ ] Redraw the 1200x630 image so the logo reads R, L, G tiles then `dl`, centered again as a group. Everything else looks the same: background, five face-down tiles, tagline, fonts, colors.
- [ ] Use the project's own fonts (Solway) and installed Playwright. Keep the drawing script outside the repo.
- [ ] Look at `favicon.svg` and `apple-touch-icon.png` and confirm neither shows the old name.

## Release

1. Merge to `main`, which deploys the site with base `/`.
2. Set the Pages custom domain to `rlgdl.com` right after the deployment, so the wrong path is live for as short a time as possible.
3. Wait for the HTTPS certificate, which can take up to an hour, then enforce HTTPS. Don't announce the address before then: rolls made over `http://` stay behind.
4. Check `https://rlgdl.com/`, its assets, one roll and a refresh, `http://` redirecting to `https://`, and the old address redirecting to the new one.

To undo: clear the custom domain and revert the merge. Remove the DNS records too if the domain stays unused, so nobody else can claim it on GitHub. Browsers that visited during the move may keep following the old redirect, and rolls made at rlgdl.com stay there, so once the domain works, fix problems there instead of undoing.

## Review Focus

- **Saved rolls do not move.** Browsers keep saves per address, and the old address will redirect. Players start with an empty History at rlgdl.com and can roll again on the day of the move.
- The clock asks the base path for the time. With base `/` it must still reach the site and read `Date`.
- The old name hiding where a search misses it: split strings, images, built files.
- Asset paths under `/`.
