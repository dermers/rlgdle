# RLGdle design

Date: 2026-12-30. Status: awaiting approval.

Items marked **(call)** were decided by Claude, not by the owner. Everything else comes from the owner's messages, screenshot and recording.

## Intent

A daily game inspired by [RNGdle](https://www.rngdle.com/) that rolls random letters instead of a number. You get one roll a day, see which patterns it holds, collect badges, write a short poem from the words you earned, and share it.

Letters add something numbers can't: a roll can spell a word.

The owner asked for front-end only for now. Accounts, a database, a leaderboard and a server-controlled roll come later, so this version must not make them hard to add.

## Goals

- One roll per UTC day, with no rerolls through normal use of the site.
- The same rhythm as RNGdle: suspenseful reveal, badge breakdown, tier, percentile, lifetime total, share, countdown.
- Odds and percentiles that are exact, not estimated.
- A poem built from the day's badge words.
- An ICM folder structure that people and agents can both follow.

## Non-goals for this version

Accounts, database, leaderboard, feed, friends, notifications, server-controlled rolls, save-file export or import, and languages other than English.

## Anti-goals

- A refresh, second tab, back button or changed device clock gives a second roll.
- The site claims to be cheat-proof. It isn't, and the About page says so.
- Badges celebrate slurs.
- It copies RNGdle's name, logo, wording or artwork. The mechanics are the inspiration; the identity is our own.

## Approaches

**Preventing rerolls**

| Approach | Trade-off |
|---|---|
| **A. Browser lock (chosen)** | Truly random and personal. A private window, another device or cleared site data gets round it. |
| B. Name-based roll | Same on every device, but players can shop for names and work out future rolls. |
| C. Same roll for everyone | No rerolls, but no personal luck, and future rolls can be worked out. |

The owner's reply was "front-end only for now", with a server-controlled roll later. That was read as A, because A is the one a server roll can replace directly.

**Building the site (call)**

| Approach | Trade-off |
|---|---|
| **React, TypeScript and Vite (chosen)** | Slightly more code to download, but suits the planned accounts, feed and leaderboard. |
| Plain TypeScript | Smallest, but the later features would probably force a rewrite. |
| Next.js | Has a server built in, which this version doesn't need. |

## The roll

- Five letters, A to Z, each equally likely and independent. That is 26^5 = 11,881,376 possible rolls. **(call)**
- Letters come from `crypto.getRandomValues` with rejection sampling, so there is no modulo bias.
- The day changes at midnight UTC, matching RNGdle's countdown.

### Reroll lock

1. On Generate, take an exclusive lock (Web Locks API) so two tabs can't roll at once.
2. Get today's date from the web host: a same-origin `HEAD` request with a cache-busting query, reading the `Date` response header. The device clock is never trusted for this.
3. Re-read the save. If its latest roll is for today or later, show that roll and stop.
4. Generate the letters, write the complete record to `localStorage`, and read it back to confirm.
5. Only then start the animation. Refreshing during the reveal shows the finished result.

Other open tabs update through the `storage` event.

| Problem | What happens |
|---|---|
| Host can't be reached | No roll. "Can't check today's date. Reconnect and try again." |
| Storage blocked or full | No roll, with an explanation that the site needs storage to save it |
| Web Locks unavailable | Continue with steps 2 to 5 |
| Save is unreadable | Copy the raw text to a backup key, start a fresh save, and tell the player |

Known limits: private windows, other browsers and devices, cleared site data, and developer tools all get round this. Safari may also delete saved data after about a week without a visit. The site calls `navigator.storage.persist()` to lower that risk.

## Scoring

- A badge's EP is `round(100 / probability)`. RNGdle's visible badges fit this formula.
- A roll's EP is the sum of its badges.
- A roll's percentile is its exact rank among all 11,881,376 rolls: the share of rolls with EP equal to or higher than it ("top X%"). Rolls in the lower half show "bottom X%", the share with EP equal to or lower.
- Percentages show two significant figures.

A build script scores every roll and writes the odds and ranking data the site ships. It must be deterministic, and CI fails if the committed data doesn't match a fresh run. The ranking data may be compacted as long as every displayed percentage stays the same.

| Tier | Roll: by EP rank | Badge: by probability |
|---|---|---|
| Scrap | bottom 1% | not used |
| Common | rest of the bottom 50% | over 10% |
| Uncommon | top 50% | 1% to 10% |
| Rare | top 25% | 0.1% to 1% |
| Epic | top 10% | 0.01% to 0.1% |
| Legendary | top 5% | 0.001% to 0.01% |
| Mythic | top 1% | under 0.001% |

The boundaries follow RNGdle. Scrap and Legendary replace its Trash and Anomaly. **(call)**

## Badges

The percentages below were measured over every roll with a draft script. The build script's numbers are the final ones; word badges will shift slightly after filtering. The catalog itself is **(call)**.

Every matching badge is awarded, including overlapping ones, unless a rule says otherwise. "In order" means tiles next to each other, read left to right.

**Words**

| Badge | Rule | Odds |
|---|---|---|
| Real Word | All five letters spell a word | 0.073% |
| Backwords | Spells a word in reverse, and isn't a palindrome | 0.072% |
| Scrambled | Can be rearranged into a word, but isn't one already | 5.0% |
| Four-Letter Word | Contains a four-letter word in order | 1.7% |
| Three-Letter Word | Contains a three-letter word in order | 15% |
| Two-Letter Word | Contains a two-letter word in order | 42% |
| Double Feature | Contains at least two different words of three or four letters | 2.2% |
| Compound | Splits exactly into a two-letter and a three-letter word, either order | 1.5% |
| Text Speak | Contains LOL, OMG, WTF, BRB, IDK, TBH, SMH, IMO, BTW, AFK, FTW, FYI, IRL, LMK, NVM, ROFL or LMAO | 0.26% |

**Matching letters**

| Badge | Rule | Odds |
|---|---|---|
| All Different | Five different letters | 66% |
| Pair | Exactly one pair | 30% |
| Two Pair | Two pairs | 2.0% |
| Three of a Kind | Exactly three the same, other two different | 1.3% |
| Full House | Three of one letter, two of another | 0.055% |
| Four of a Kind | Four the same | 0.027% |
| Five of a Kind | All the same | 0.00022% |
| Double Letter | Two identical letters side by side | 15% |
| Triple Letter | Three identical letters side by side | 0.43% |
| Bookends | First and last letters match | 3.8% |
| Palindrome | Reads the same both ways | 0.15% |
| Ping-Pong | Alternates two letters, like ABABA | 0.0055% |

**Order**

| Badge | Rule | Odds |
|---|---|---|
| Neighbors | Two letters side by side are also adjacent in the alphabet | 26% |
| ABC | Three in a row in alphabet order, forwards or backwards | 0.80% |
| ABCD | Four in a row, forwards or backwards | 0.020% |
| Straight | All five in a row, forwards or backwards | 0.00037% |
| Climber | Every letter later in the alphabet than the last | 0.55% |
| Slider | Every letter earlier than the last | 0.55% |
| Mountain | Rises to the middle letter, then falls | 4.1% |
| Valley | Falls to the middle letter, then rises | 4.1% |
| Even Steps | Same non-zero alphabet gap between every pair of neighbors | 0.0012% |

**Vowels** (A, E, I, O, U)

| Badge | Rule | Odds |
|---|---|---|
| No Vowels | None | 34% |
| Lone Vowel | Exactly one | 41% |
| Say It Out Loud | Consonant, vowel, consonant, vowel, consonant | 1.9% |
| All Vowels | All five are vowels | 0.026% |
| Full Set | A, E, I, O and U once each | 0.0010% |

**Keyboard** (US QWERTY)

| Badge | Rule | Odds |
|---|---|---|
| Top Row, Home Row, Bottom Row | All letters from that row; three badges | 0.84%, 0.50%, 0.14% |
| Lefty, Righty | All typed by that hand; two badges | 6.4%, 1.4% |
| Switch Hands | Every letter switches hands | 6.0% |
| Key Slide | Three neighboring keys in a line, either direction | 0.67% |
| Long Slide | Four | 0.015% |
| Key Smash | Five | 0.00024% |

**Themes**

| Badge | Rule | Odds |
|---|---|---|
| Roman | Only I, V, X, L, C, D, M | 0.14% |
| Sheet Music | Only A to G | 0.14% |
| Mirror | Only A, H, I, M, O, T, U, V, W, X, Y | 1.4% |
| Genome | Only A, C, G, T | 0.0086% |
| Periodic | Splits completely into chemical element symbols | 13% |
| Front Half, Back Half | Only A to M, or only N to Z; two badges | 3.1% each |

**Values** (standard Scrabble letter values; A = 1 to Z = 26 for sums)

| Badge | Rule | Odds |
|---|---|---|
| High Scorer | Letter values total 20 or more | 30% |
| Triple Word Score | Letter values total 30 or more | 3.1% |
| Cheap Tiles | Every letter is worth 1 | 0.84% |
| Nice | Alphabet sum is 69 | 2.3% |
| The Answer | Alphabet sum is 42 | 0.79% |
| Prime Time | Alphabet sum is prime | 22% |

**Letters:** 26 badges, one per letter, for containing it at least once: Alpha, Bravo, Charlie and so on through Zulu. Each is 18%. They give every roll something to collect and good words for poems.

Each badge has a name, emoji, one-line rule, the tiles it highlights, and its poem words.

### Word list

ENABLE, which is public domain, limited to words of two to five letters.

**Offensive words (call).** A short blocklist covers slurs, words known mainly as slurs even if they have an innocent meaning, and terms for sexual violence. It includes such words even when ENABLE doesn't. Ordinary swearing and mild innuendo stay in, in keeping with Text Speak.

- Blocked words are removed from the word list.
- If a roll contains a blocked word in order, forwards, anywhere in its five letters, it earns no badges from the Words group and adds none of its own words to the poem bank. All its other badges count as normal.
- For those rolls, the share text says "a roll best left unsaid" in place of the letters. The player still sees their real roll.
- Blocked words also don't count as targets for Backwords or Scrambled.
- The letters are never changed or rerolled, because that would bias the odds.
- These rules are part of scoring, so the build script includes them in the odds. The list is reviewed in the adversarial review before the data is frozen for release. Later changes need a new ruleset version.

## Poem **(call, except the idea itself)**

- After the reveal, "Write a poem" opens a word bank, and you tap words to add them in order.
- The bank holds each earned badge's poem words (three to six per badge, including parts of its name), plus every valid word of two or more letters found in order in the roll (none if the roll contains a blocked word). Each can be used once.
- Small linking words (a, the, and, of, to, in, on, is, my, you, I, we, not) are always there and reusable, as are a comma, dash and full stop.
- Up to 12 words. No typing, so shared poems can only contain words we ship.
- It can be edited until the next UTC day, then stays with that roll in History.

## Screens

Hash routes, so it works on any static host.

- **Today, before rolling:** five "?" tiles, a one-line pitch, Generate, and your best roll so far.
- **Today, after rolling:**

```
              [ Q U E E N ]
            MYTHIC · TOP 0.30%
                141,087 EP
          Lifetime EP: 187,402
      [ Share ]     [ Write a poem ]
          Next roll in 5h 08m 58s

              BADGE BREAKDOWN
 👑 REAL WORD      EPIC  NEW   +137,580 EP
    All five letters spell a word.
    [Q][U][E][E][N]
```

- **Collection:** every badge with its odds, how often you've earned it and when you first did. Unearned ones are dimmed but still show their rule.
- **History:** past rolls with date, tier, EP, badges and poem.
- **About:** rules, tiers, how odds are worked out, the reroll limits, and credit to RNGdle.
- **Settings:** light, dark or system theme.

**Reveal:** letters lock left to right over about six seconds, then badges appear from lowest to highest EP while the total counts up. Tier, percentile and buttons come last. Skip is always available. With reduced motion turned on, the result appears at once.

**Share** uses the device share sheet on phones and copies to the clipboard elsewhere:

```
RLGdle 2026-12-30
🟥 QUEEN · Mythic, top 0.30%
141,087 EP · 8 badges
"the queen is not in"
https://dermers.github.io/rlgdle/
```

**Look (call):** RNGdle's centered layout and dark, glowing feel, with letter tiles as our own visual signature. Tier is always written as well as colored.

**Quality bar:** WCAG 2.2 AA, fully keyboard usable, screen readers hear the final result once rather than every animation frame, works from 320 px wide, and supports the latest two versions of Chrome, Safari, Firefox and Edge.

## Ready for a server later

- `RollSource` answers "what day is it?" and "give me today's roll". The version here uses the host date and browser randomness. A server version would replace it.
- `SaveStore` loads and commits rolls and poems. The version here uses `localStorage`. An account version would replace it.
- Scoring is pure code with no browser dependencies, so a server can run the same rules.
- Saves have a schema version. Each roll records its day, letters, total EP, tier, percentile, ruleset version, and each badge's ID and EP. Old results can then be shown in full after the badges change, without shipping old data.

## Repository (ICM)

```
CLAUDE.md            Layer 0: what this is, folder map
CONTEXT.md           Layer 1: which task goes to which stage
_config/             Layer 3: game rules, design system, voice, engineering rules
shared/              Layer 3: review protocol
stages/
  01-design/         CONTEXT.md, references/, output/
  02-plan/
  03-build/
  04-review/
  05-release/
app/                 the site: source, tests, build scripts, data
.github/workflows/   checks and deployment
```

Each stage's `CONTEXT.md` has Inputs, Process and Outputs, with audits and checkpoints where they apply, in under 80 lines. Reference files stay under 200 lines. Stage outputs are committed here because they are this project's record; ICM's rule against that is for reusable templates. **(call)**

## How it gets built and reviewed

- Subagents take separate parts with agreed interfaces: scoring and data, roll lock and saves, screens, and ICM files. Tests come first for game logic.
- **Adversarial review:** fresh reviewers try to break it. They look for ways to reroll, wrong odds, corrupted saves, accessibility failures and misleading claims. Each finding must be reproduced before it's fixed.
- **Collaborative review:** reviewers for game feel, copy and code clarity suggest improvements and respond to each other's suggestions.
- Findings and decisions are recorded in `stages/04-review/output/`.

**Done means:** unit tests, a check against the full set of rolls, and browser tests of the reroll lock all pass; the site has been played in a real browser on desktop and phone sizes; and no confirmed serious finding is open.

## Release

GitHub Pages at `https://dermers.github.io/rlgdle/`, deployed by GitHub Actions from `main`. The owner has to choose "GitHub Actions" once under Settings, Pages, because the GitHub command-line tool isn't installed on this machine.

## Left to the builder

Emoji and poem words for each badge, exact colors and type, animation timing within the limits above, file layout inside `app/`, and the format of the ranking data.
