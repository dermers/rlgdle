# House badges: review record

**Date:** 2026-12-31.

## Scope

Commit `0810c01`: GDL added to House Special, a jackpot for RLGDL, ruleset 2. One fresh reviewer.

## Findings

| ID | Severity | Finding | Confirmed | Outcome |
|---|---|---|---|---|
| H1 | Minor | When GDL overlaps DLE, RLG or RNG, the House Special card joins them: QGDLE shows "You found GDLE." At most 54 rolls | Yes | Accepted. Red Tape and Frequent Flyer already do the same |
| H2 | Minor | On a phone in WebKit, going from low on Collection to History opens History partway down | Yes, and in the first release too | Left for a separate fix |

## Suggestions

None. No separate collaborative round, because the change adds one badge row and one word. **(call)**

## Open findings

H1 and H2, both minor.

## Verdict

Ready to release. An independent count gave the same odds for House Special (7,991 of 11,845,153 rolls), and no other badge's odds moved. Rolls saved under ruleset 1 loaded unchanged. Types, 583 unit tests, odds, build, and 52 browser tests passed, with 2 skipped because they apply only to phones.
