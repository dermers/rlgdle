# Languages and new badges: release note

**Released:** 2026-12-31, version 1.1.0, ruleset 3, commit `9f3ac40` on `main`, tagged `v1.1.0`. Live at https://rlgdl.com/. Version 1.0.0 is tagged at `774d273`.

Words in Spanish, French, Portuguese and German now earn badges. There are 25 new badges, 218 in all, and a changelog. Of the terms that could still be rolled in 1.0.0, 329 more are blocked. The full list of changes is in [CHANGELOG.md](../../../CHANGELOG.md).

1.1.0 went out twice that day. The first release was `d44372e`. The second, `9f3ac40`, added the changelog page, linked from the about page. The owner chose to keep both as 1.1.0, so the tag was moved from the first commit to the second. Rolls, scoring and saves are the same in both.

## Checked

The first release:

| Check | Result |
|---|---|
| GitHub Actions | All checks and the deployment passed on the first attempt |
| Live files | The same as the build that was reviewed |
| Live site, Chromium at 1280x900 and WebKit at iPhone 15 size | Rolled once. A refresh showed the same roll. No errors. The collection says 218 |
| Old save on the live site | Three rolls scored by 1.0.0: same EP in History, same badge count today, no second roll, save unchanged |

The changelog page:

| Check | Result |
|---|---|
| GitHub Actions | Deployed on the third try. First the 20,000-roll Crickets test ran past its 60-second limit, which is now 180. Then GitHub Pages turned the deployment down, and a rerun worked |
| Live site, Chromium at 1280x900 and WebKit at iPhone 15 size | Rolled once. A refresh showed the same roll. The about page leads to the changelog and back. Both releases and all 19 lines are there. No errors |
| Review | None beyond the author's own checks |

## Left open

From the [review record](../../04-review/output/languages-and-badges-review.md):

- No native speaker has checked the word lists. Terms to look at are in `../../04-review/references/languages-and-badges-unsure.rot13.txt`, encoded.
- A tab still open on 1.0.0 can roll a newly blocked term until it is reloaded.
- Not tried on a real phone, in real Safari or Firefox, or with a real screen reader.
- Suggestions F5, F6, CR5 and CR6 are for a later version.
