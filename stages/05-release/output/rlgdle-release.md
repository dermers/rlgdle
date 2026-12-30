# RLGdle release note

**Released:** 2026-12-30, version 1, ruleset 1, commit `934dd56` on `main`. Live at https://dermers.github.io/rlgdle/.

## Checked

| Check | Result |
|---|---|
| Fresh clone before the merge | 578 unit tests, 52 browser tests, types, odds and build pass. 2 browser tests are skipped because they apply only to phones |
| GitHub Actions | All checks and the deployment passed on the second attempt. The first was canceled while waiting in a GitHub outage, and never started |
| Live site, Chromium at 1280x800 | Rolled once. A refresh and a second tab showed the same roll. No errors |
| Live site, WebKit at 390x844 | The same |

There were no earlier saves to check, because this is the first release.

## Left open

- The minor findings accepted in the [review record](../../04-review/output/rlgdle-review.md).
- Not tried on a real phone, in real Safari or with a real screen reader.
- The limits of one roll a day, listed in the README, stay until there is a server.
