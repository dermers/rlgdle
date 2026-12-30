# RLGdle review record

Protocol: [review-protocol.md](../../../shared/review-protocol.md). Offensive terms are never written out here.

## Scope

- **First round:** commit `1aaa6d9`, all code. Four adversarial reviewers (rerolls and saves; slurs and word lists; odds and scoring; accessibility and phones), then three collaborative reviewers (game feel, copy, code clarity) who answered each other in a second round.
- **Final round:** commit `bdc0d22`, two fresh reviewers (filter and rules; whole site and code).

## Findings

All were reproduced before being fixed, except O7.

### Rerolls and saved data

No second roll through normal use, and no lost roll, in Chromium, WebKit and Firefox.

| ID | Severity | Finding | Result |
|---|---|---|---|
| L1 | Moderate | A poem could be changed after its day ended if the host was down | Fixed: saving asks the host for the day |
| L2 | Moderate | An unreadable save with little free space locked the player out | Fixed |
| L3 | Moderate | After one failed check, an old roll was shown as today's | Fixed: retries by itself, shows the date |
| L4, L5 | Minor | "New day" and "couldn't be read" messages at the wrong time | Fixed |
| L6 | Minor | Leaving the page lost a poem draft | Fixed for the session |
| L7 | Minor | Leaving a very long History froze for seconds | Fixed: 2.0 s down to about 30 ms at five years of rolls |
| L8, L9 | Minor | Countdown rests at zero while the host is down; a storage error stays until the next press | Accepted. Both clear by themselves or on the next press |

### Slurs and word lists

| ID | Severity | Finding | Result |
|---|---|---|---|
| W1, W2 | **Serious** | A shortened slur counted as a valid word, and respellings of blocked terms could be rolled | Fixed: 29 terms added |
| W3 | Moderate | "Did you mean" could suggest words related to excluded ones | Fixed |
| W4 | Moderate | Sexual and anatomical words were celebrated and suggested | Fixed: 71 words excluded. Ordinary swearing stays |
| W5, W6 | Moderate, minor | Finds lists missed obvious words, or had odd ones | Fixed |
| W7 | Minor | Two poem words side by side could read as a blocked term | Accepted. The space stays visible, and a player has to choose it |
| W8 | **Serious** | Found by the coordinator in reveal captures: slurs on the excluded list could still fill the tiles | Fixed: 17 terms moved to blocked |

The coordinator also blocked the 17 borderline terms the reviewer left to judgement, because the owner's rule is strict and they cost two obscure words.

**Final round.** The reviewer replayed 140,853 reveals (10 million frames) and 42,741 rolls, and compared the list again with outside lists.

| ID | Severity | Finding | Result |
|---|---|---|---|
| F1 | **Serious** | The Road Trip card joined two state codes across a gap. On 83 rolls that spelled a blocked term, and on others nonsense | Fixed: codes are named separately. Every pair of codes is tested |
| F2 | **Serious** | More slurs and respellings could be rolled | Fixed: 51 terms added, including three short ones kept until then for the ordinary words they cost |
| F3 | Moderate | Near Miss could say "Did you mean" with a different word from Typo or Autocorrect | Fixed: it has its own sentence |
| F4 | Minor | Petting Zoo missed some animals | Fixed, except OX. It would more than double the badge's odds |

The blocked list now has 221 terms. Two short terms, `wvt` and `nob` in ROT13, are left out on purpose, because they are nearly always read as something else and would cost common words. No list is complete, and slurs in languages other than English are only partly covered.

### Odds and scoring

An independent recount matched every badge exactly.

| ID | Severity | Finding | Result |
|---|---|---|---|
| O1 | Moderate | Finds badges skipped answers that fit their own sentence | Fixed with W5 |
| O2 | Moderate | A retired badge would always show as Common | Fixed: tier comes from the saved EP |
| O3 | Moderate | Backwords was worth more than Real Word | Fixed: new rule, and a test |
| O4 to O6 | Minor | Two unclear sentences; two suggestions on one roll | Fixed |
| O7 | Minor | Retiring a badge could make that day's poem impossible to edit. From reading the code, not reproduced | Fixed: words already in a saved poem stay available |

### Accessibility and phones

axe found no violations in 34 screen states.

| ID | Severity | Finding | Result |
|---|---|---|---|
| A1 | Moderate | Poem words couldn't be pressed at 400% zoom | Fixed |
| A2, A11 | Moderate, minor | Larger text was cut off on phones | Fixed: checked at 150% and 200%, 390 and 320 px |
| A3, A8, A9 | Moderate, minor | Focus was taken, lost or made the page jump | Fixed |
| A4 | Moderate | Forced colors hid edges and states | Fixed |
| A5 | Moderate | Content sat under a notch in landscape | Fixed, simulated only |
| A6, A7 | Minor | Skip was off center in WebKit and covered badges | Fixed |
| A10, A12 | Minor | Faint markers in the light theme; an old announcement stayed | Fixed |

## Suggestions

| Suggestion | Decision |
|---|---|
| Award letter badges as the tiles lock, on one shared card | Accepted by all three |
| React when a word is spelled, and spin longer when one is still possible | Accepted |
| Say how close every roll came to a word | Accepted. Also added to the share text |
| Deal poem words 12 at a time, tap a word to take it back, more linking words | Accepted |
| Drop nine near-duplicate badges | Eight dropped. Easy Street stays, because copy gave it its own joke |
| Show the working on number badges | Accepted |
| Bigger differences between tier celebrations | Accepted, without dimming the page |
| "Roll" instead of "Generate"; "Moo Point" instead of "Barnyard Chorus" | Accepted |
| Move Lifetime EP to History | Rejected. The design lists it on the result |
| Leave jackpots out of the badge total | Rejected. It shrinks a number the owner wanted near 200 |
| Rename About to Help; "Save and share" | Rejected. The design says About, and Safari may refuse to share after waiting for a save |
| Clearer code and docs (14 items) | 13 accepted; moving tier colors into one file is only documented |
