# RLGdle design

Date: 2026-12-30. Status: approved by the owner with notes on 2026-12-30; this version includes the notes and the changes made in review, listed under [Changes made in review](#changes-made-in-review).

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
- A slur appears on screen, even for a moment during the reveal.
- The site talks about how it is built. Implementation details, including the limits of the reroll lock, belong only in the repo's docs.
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
- **No slurs, ever (owner).** If the letters contain a slur anywhere in order, the whole roll is silently redrawn before it is saved or shown. Nothing on screen reveals this. Redrawing the whole roll, not just the last letter, keeps every allowed roll equally likely. **(call)**
- The spinning letters in the reveal follow the same rule: the locked letters plus the spinning ones never spell a slur in any frame.
- The day changes at midnight UTC, matching RNGdle's countdown.

### Reroll lock

1. On Roll, take an exclusive lock (Web Locks API) so two tabs can't roll at once.
2. Get today's date from the web host: a same-origin `HEAD` request with a cache-busting query, reading the `Date` response header. The device clock is never trusted for this.
3. Re-read the save. If its latest roll is for today or later, show that roll and stop.
4. Generate the letters, redrawing if they contain a slur, write the complete record to `localStorage`, and read it back to confirm.
5. Only then start the animation. Refreshing during the reveal shows the finished result.

Other open tabs update through the `storage` event.

| Problem | What happens |
|---|---|
| Host can't be reached | No roll. "Can't roll right now. Check your connection and try again." |
| Storage blocked or full | No roll. "Your browser is blocking saved data, so your roll can't be kept. Allow it and try again." |
| Web Locks unavailable | Continue with steps 2 to 5 |
| Save is unreadable | Copy the raw text to a backup key, start a fresh save, and tell the player |

Known limits, accepted by the owner until there is a server, and documented only in the repo: private windows, other browsers and devices, cleared site data, and developer tools all get round this. Safari may also delete saved data after about a week without a visit. The site calls `navigator.storage.persist()` to lower that risk.

## Scoring

- A badge's EP is `round(100 / probability)`. RNGdle's visible badges fit this formula.
- A roll's EP is the sum of its badges.
- A roll's percentile is its exact rank among all allowed rolls: the share of rolls with EP equal to or higher than it ("top X%"). Rolls in the lower half show "bottom X%", the share with EP equal to or lower.
- Percentages are rounded up to two significant figures, without trailing zeros: "0.3%". "Bottom" never shows more than 50%.

Allowed rolls are the 11,881,376 combinations minus the few that contain a slur. Probabilities are measured over allowed rolls.

A build script scores every allowed roll and writes the odds and ranking data the site ships. It must be deterministic, and CI fails if the committed data doesn't match a fresh run. The ranking data may be compacted as long as every displayed percentage stays the same.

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
| Backwords | Four or more letters in order spell a different word when read right to left | 1.7% |
| Scrambled | Can be rearranged into a word, but isn't one already | 5.0% |
| Four-Letter Word | Contains a four-letter word in order | 1.7% |
| Three-Letter Word | Contains a three-letter word in order | 15% |
| Two-Letter Word | Contains a two-letter word in order | 42% |
| Double Feature | Contains at least two different words of three or four letters | 2.2% |
| Compound | Splits exactly into a two-letter and a three-letter word, either order | 1.5% |
| Typo | Not a word, but one edit from an everyday word of four to six letters | 3.7% |
| Autocorrect | Not a word or a Typo, but two edits from one | 50% |
| Fat Finger | Not a word, but one letter replaced by a neighboring key from an everyday five-letter word | 0.54% |
| Swapped | Not a word, but two side-by-side letters swapped from an everyday five-letter word | 0.11% |
| Near Miss | Has no four-letter word, but four letters in order are one edit from an everyday four-letter word. Not given to real words | 30% |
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

**Extra badges**, added at the owner's request. The ideas come from a [list of RNGdle's badges](https://github.com/CubityFirst/rngdle-ep-calculator); the names and rules are ours. **(call)** Odds are rough estimates.

| Badge | Group | Rule | Odds |
|---|---|---|---|
| Opening Move | words | Spells a popular word-game opener: ADIEU, ARISE, AUDIO, CRANE, CRATE, IRATE, RAISE, ROATE, SALET, SLATE, SOARE, STARE, TRACE | 0.0001% |
| Meet the Maker | words | Spells SHAWN, who made RLGdle | 1 roll |
| House Special | words | Contains RLG, RNG or DLE in order | 0.05% |
| Petting Zoo | words | Contains a four-legged animal in order, like CAT or GOAT | 0.5% |
| Snack Time | words | Contains a three- or four-letter food or drink in order (choose 25 to 40 familiar ones) | 0.5% |
| Small Talk | words | Contains a greeting in order: HI, HEY, YO, SUP, HOLA, AHOY, CIAO, HELLO, HOWDY | 1.2% |
| Family Reunion | words | Contains MOM, DAD, SIS, BRO, SON, POP, NAN or AUNT in order | 0.12% |
| SOS | words | Contains SOS or HELP in order | 0.02% |
| Do Re Mi | words | Contains DO, RE, MI, FA, SOL, LA or TI in order | 3.5% |
| Road Trip | words | Contains a US state postal code in order | 27% |
| Chorus | matching | The same two letters in order appear twice without overlapping, like ABCAB | 0.4% |
| Club Sandwich | matching | The middle three match, and neither end matches them | 0.14% |
| Dancing Queen | matching | Contains a four-letter palindrome, like ABBA | 0.3% |
| Zigzag | order | Every step switches between going later and going earlier in the alphabet | 25% |
| Inchworm | order | No step is more than one letter of the alphabet. Not given to five of a kind | 0.02% |
| Jumbled Straight | order | Five letters in a row in the alphabet, in mixed-up order. Not given to a Straight | 0.02% |
| Six Seven | order | Contains F then G, the sixth and seventh letters | 0.6% |
| Vowel Movement | vowels | Vowel, consonant, vowel, consonant, vowel | 0.46% |
| Yodel | vowels | Three or more vowels in a row | 1.9% |
| Flip Phone | keyboard | Every letter is on the same phone key (ABC, DEF, GHI, JKL, MNO, PQRS, TUV, WXYZ) | 0.03% |
| Cartwheel | themes | Looks the same upside down: H, I, N, O, S, X and Z are unchanged, and M and W swap | 0.005% |
| Straight Edge | themes | Only letters with no curves: A E F H I K L M N T V W X Y Z | 6.4% |
| Curves Ahead | themes | Only letters with curves: B C D G J O P Q R S U | 1.4% |
| Blackjack | values | Letter values total exactly 21 | about 4% |

**The rest of the catalog.** The owner asked for close to 200 badges, as RNGdle has 233. These brought the total to 200, and review cut it to 192. Two new groups, Finds and Jackpots, take the themed words and the exact rolls. The code and its generated odds are the final word on which badges exist. **(call)**

**Finds**

| Badge | Rule |
|---|---|
| Bird Watcher | Contains a bird (OWL, HEN, DUCK, SWAN) |
| Gone Fishing | Contains a fish or sea creature (COD, EEL, TUNA, CRAB) |
| Bug Report | Contains an insect or creepy-crawly (ANT, BEE, MOTH) |
| Anatomy Class | Contains a body part (ARM, EAR, KNEE) |
| Paint Box | Contains a color (RED, TAN, BLUE) |
| Weather Report | Contains some weather (SUN, FOG, RAIN) |
| Dress Code | Contains something to wear (HAT, TIE, SOCK) |
| Toolbox | Contains a tool (AXE, SAW, NAIL) |
| Band Practice | Contains an instrument (SAX, HARP, DRUM) |
| Parking Lot | Contains a way to get around (CAR, BUS, BIKE) |
| Garden Party | Contains a plant or tree (OAK, IVY, FERN) |
| Board Games | Contains a game or a piece of one (UNO, DICE, CHESS) |
| By the Numbers | Contains a number word (ONE, TWO, TEN) |
| Name Tag | Contains a short first name (AMY, BEN, SAM) |
| Stargazer | Contains something from the night sky (STAR, MOON, MARS) |
| Royal Court | Contains a title (KING, DUKE, LORD) |
| Comic Book | Contains a sound effect (POW, ZAP, BOOM) |
| Moo Point | Contains an animal noise (MOO, BAA, OINK) |
| All the Feels | Contains a feeling (JOY, SAD, LOVE) |
| Crossword Regular | Contains a crossword favorite (ERA, ALOE, ETUI) |
| Shiver Me Timbers | Contains pirate talk (ARR, RUM, MATEY) |
| Trick or Treat | Contains something spooky (BOO, BAT, HEX) |
| Pocket Change | Contains some money (CENT, DIME, YEN) |
| Tech Support | Contains a tech term (USB, WIFI, LAG) |
| Red Tape | Contains a government agency (FBI, IRS, DMV) |
| Frequent Flyer | Contains a well-known airport code (LAX, JFK, LHR) |
| Greek Life | Contains a Greek letter's name (PI, MU, BETA) |
| Star Sign | Contains LEO, ARIES, VIRGO or LIBRA |
| Save the Date | Contains a short month or day (JAN, FRI) |
| Passport Stamp | Contains a country (PERU, CUBA, ITALY) |
| City Break | Contains a city (ROME, OSLO, PARIS) |
| Channel Surfing | Contains a TV channel (BBC, HBO, MTV) |
| Swear Jar | Contains a very mild swear (DAMN, HECK, DRAT) |
| Straight Answer | Contains a yes or a no (YES, YEP, NO, NOPE) |

**Words**

| Badge | Rule |
|---|---|
| More Than One | Ends in S |
| Been There | Ends in ED |
| Happening Now | Ends in NG |
| Even Better | Ends in ER |
| Quite Frankly | Ends in LY |
| Try Again | Starts with RE |
| Undone | Starts with UN |
| Silent Partner | Starts with KN, GN, PS, PT or WR |
| Quiet Please | Contains SH |

**Matching**

| Badge | Rule |
|---|---|
| Hopscotch | The same letter appears two places apart, with a different letter between |
| Googly Eyes | Contains OO |
| Snooze | Has two or more Zs |

**Order**

| Badge | Rule |
|---|---|
| Staircase | Never goes earlier in the alphabet, with at least one repeat and one climb |
| Escalator | Never goes later in the alphabet, with at least one repeat and one drop |
| A to Z | Contains both A and Z |
| Grand Finale | Ends with Z |

**Vowels**

| Badge | Rule |
|---|---|
| Lone Consonant | Exactly four vowels |
| Vowel Collector | Has three or more different vowels |
| Open Door | Starts and ends with a vowel |
| Y Not | Has a Y and none of A, E, I, O, U |

**Themes**

| Badge | Rule |
|---|---|
| Hugs and Kisses | Contains XO or OX |
| Quite Right | Has a Q followed by a U |
| Hole in One | Only letters with a closed loop: A, B, D, O, P, Q, R |
| Still Water | Only letters that mirror top to bottom: B, C, D, E, H, I, K, O, X |
| Dot Dot Dot | Only letters that are all dots in Morse code: E, H, I, S |
| Dash It All | Only letters that are all dashes in Morse code: M, O, T |
| Report Card | Only grades: A, B, C, D, F |
| Royal Flush | A, K, Q, J and T, in any order |
| Face Cards | Only A, K, Q, J, T |
| Tic-Tac-Toe | Only X and O |
| One Size Fits All | Only S, M, L, X |
| Which Way | Only N, S, E, W |
| Player One | Only W, A, S, D |

**Values**

| Badge | Rule |
|---|---|
| Easy Street | Only the letters people guess first: R, S, T, L, N, E |
| Hard Mode | Only J, Q, X, Z, V, K, W, Y, B, P |
| Even Stevens | Every letter is even in the alphabet (B, D, F...) |
| Odd Squad | Every letter is odd in the alphabet (A, C, E...) |
| Century Club | Alphabet sum is 100 |

**Jackpots (one exact roll each)**

| Badge | Roll |
|---|---|
| Hello There | HELLO |
| Pure Luck | LUCKY |
| Extra Cheese | PIZZA |
| Beep Boop | ROBOT |
| Bingo | BINGO |
| Level Up | LEVEL |
| So Meta | BADGE |
| Nothing Happens | XYZZY |

Each badge has a name, emoji, one-line rule, the tiles it highlights, and its poem words.

### Word list

- **Valid words:** ENABLE, which is public domain, limited to words of two to five letters, plus SHAWN, the site's creator **(owner)**. Rolling it also earns Meet the Maker, one of the one-roll jackpots. **(call)**
- **Everyday words:** the targets for typo badges. These are words in SCOWL's lists up to size 35 (free to use with its notice) that are also in ENABLE, plus SHAWN. Correcting only to familiar words makes the badge feel like real autocorrect.

**Edits.** One edit is a wrong letter, a missing letter, an extra letter, or two side-by-side letters swapped. Two edits is any two of those in turn. Real Word, Typo and Autocorrect never overlap; a roll gets only the closest. The closer the roll, the more EP, and Real Word is always worth more than Typo, Fat Finger and Swapped put together. A test enforces this.

Typo badges name the word they found, as in "Did you mean QUEEN?". A roll never names two: Swapped's word comes first, then Fat Finger's, then Typo's. If several are equally close, the most common wins, then the first alphabetically. That word joins the poem bank.

**Blocked and excluded words**

- **Blocked** terms are slurs, including shortened and alternate spellings that fit in five letters. A roll containing one can't happen. This is deliberately strict. The one exception is a short, hand-checked list of ordinary five-letter words that happen to contain one, such as NIGHT and SPICE: they can be rolled, but only as the whole word **(owner)**. In the reveal, the rest of such a word locks early, so the shorter term never stands alone.
- **Excluded** words can appear as letters but never count as words, targets or poem words: terms for sexual violence, explicit sexual and anatomical words, and words that are only offensive in some uses. Ordinary swearing stays in, in keeping with Text Speak. **(call)**
- Both lists are stored in the repo in ROT13 so they aren't readable at a glance, and the site ships the blocked list only as number codes.
- The lists are checked in the adversarial review before release. Later changes need a new ruleset version.

## Poem **(call, except the idea itself)**

- After the reveal, "Write a poem" opens a word bank, and you tap words to add them in order.
- The bank holds each earned badge's poem words (three to six per badge, including parts of its name), plus every valid word of two or more letters found in order in the roll. Each can be used once. Words from the roll always show, with 12 of the others dealt at a time; the player can deal new ones or show them all.
- Small linking words (a, the, and, of, to, in, on, is, my, you, I, we, not, with, for, but, it, be, that, are, your, so) are always there and reusable, as are a comma, dash and full stop.
- Up to 12 words. No typing, so shared poems can only contain words we ship.
- It can be edited until the next UTC day, then stays with that roll in History.

## Screens

Hash routes, so it works on any static host.

- **Today, before rolling:** five "?" tiles, a one-line pitch, Roll, your best roll so far, your collection progress and your last roll. New players see an example roll instead.
- **Today, after rolling:**

```
              [ Q U E E N ]
            MYTHIC · TOP 0.13%
                594,937 EP
            You spelled QUEEN.
        1 new badge. 73 of 192 found.
          Lifetime EP: 640,392
      [ Share ]     [ Write a poem ]
          Next roll in 5h 08m 58s

              BADGE BREAKDOWN
 🤴 ROYAL COURT    EPIC  NEW   +429,951 EP
    Your roll is hiding a title, like KING or DUKE.
    [Q][U][E][E][N]
```

- **Collection:** every badge with its odds, how often you've earned it and when you first did. Unearned ones are dimmed but still show their rule.
- **History:** past rolls with date, tier, EP, badges and poem.
- **About:** how to play, what the tiers mean, and a line crediting RNGdle as the inspiration. Nothing about how the site works inside.
- **Settings:** light, dark or system theme.

**Reveal:** letters lock left to right over about six seconds, and each letter's badge is awarded as it locks. If the roll holds a word, its tiles react. The other badges then appear from lowest to highest EP while the total counts up. Tier, percentile, nearest word and buttons come last. Letter badges share one "Your letters" card at the bottom of the list. Skip is always available. With reduced motion turned on, the result appears at once.

**Share** uses the device share sheet on phones and copies to the clipboard elsewhere. It follows the shape of the RNGdle share the owner supplied, with the top three badges by EP. Letter badges are used only if there are fewer than three others. Unless the roll is a real word, a line under the tier says how close it came, like "Two changes from PICKS":

```
RLGdle 🎲 QUEEN

🟥 MYTHIC • Top 0.13%

🟪 🤴 Royal Court
🟪 👑 Real Word
🟦 ✅ Quite Right
+8 more

"the queen is not in"

594,937 EP
https://dermers.github.io/rlgdle/
```

Square colors, from Scrap to Mythic: ⬛ ⬜ 🟩 🟦 🟪 🟧 🟥. With no poem, that line is left out.

**Look (call):** RNGdle's centered layout and dark, glowing feel, with letter tiles as our own visual signature. Tier is always written as well as colored.

**Quality bar:** WCAG 2.2 AA, fully keyboard usable, screen readers hear the final result once rather than every animation frame, works from 320 px wide, and supports the latest two versions of Chrome, Safari, Firefox and Edge.

## Ready for a server later

- `RollSource` answers "what day is it?" and "give me today's roll". The version here uses the host date and browser randomness. A server version would replace it.
- `SaveStore` loads and commits rolls and poems. The version here uses `localStorage`. An account version would replace it.
- Scoring is pure code with no browser dependencies, so a server can run the same rules.
- Saves have a schema version. Each roll records its day, letters, total EP, tier, percentile, ruleset version, and each badge's ID and EP. Old results can then be shown in full after the badges change, without shipping old data.

## Changes made in review

All **(call)**, made after the adversarial and collaborative reviews. The reasons are in the review record.

- Eight badges that repeated others are gone: Tongue Twister, Lonely Q, High Stakes, Almost Home, Balancing Act, Head of the Line, Hexed and Vitamins.
- Backwords, Happening Now, Hopscotch, Petting Zoo and Stargazer have new rules, so Real Word is worth more than every other badge in its group and one word is rarely paid for twice.
- Rarer Finds badges can still be worth more than Real Word by themselves. That follows from the EP formula.
- The button says Roll. The result and the share text say how close the roll came to a word.
- Letter badges are awarded as the letters lock.
- Poems have nine more linking words, and are dealt a hand of words.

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
- **Adversarial review:** fresh reviewers try to break it. They look for ways to reroll, slurs that get through, wrong odds, corrupted saves, accessibility failures and misleading claims. Each finding must be reproduced before it's fixed.
- **Collaborative review:** reviewers for game feel, copy and code clarity suggest improvements and respond to each other's suggestions.
- Findings and decisions are recorded in `stages/04-review/output/`.

**Done means:** unit tests, a check against the full set of rolls, and browser tests of the reroll lock all pass; the site has been played in a real browser on desktop and phone sizes; and no confirmed serious finding is open.

## Release

GitHub Pages at `https://dermers.github.io/rlgdle/`, deployed by GitHub Actions from `main`. Pages has to be switched on once with "GitHub Actions" as the source, using `gh` if it is logged in, or by the owner under Settings, Pages.

## Left to the builder

Emoji and poem words for each badge, exact colors and type, animation timing within the limits above, file layout inside `app/`, and the format of the ranking data.
