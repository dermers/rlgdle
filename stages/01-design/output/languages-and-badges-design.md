# Languages and new badges: design

Date: 2026-12-31. Status: approved by the owner on 2026-12-31. Topic slug: `languages-and-badges`. Ships as version 1.1.0, ruleset 3.

Items marked **(call)** were decided by Claude, not by the owner. Odds were measured over all 11,845,153 rolls allowed today, with a throwaway script. The build script's numbers are the final ones and will move slightly when the new words are screened.

## Intent

The owner asked for five things:

1. A changelog that starts at 1.0.0 and is kept up.
2. More interesting badges and scoring, including one for the best Scrabble word the letters can make.
3. Words in more languages. The owner cut the first list of ten to five: English, Spanish, French, Portuguese and German.
4. A badge for a roll that earns nothing else.
5. Badges for keyboard layouts: one for the exact first five letters, and one for those letters mixed up.

The owner hasn't said why they want more languages. This design assumes it is to give more rolls something to find, and to give speakers of those languages a nod. **(call)**

## Goals

- A roll that hides a Spanish, French, Portuguese or German word earns a badge that names the word.
- 25 new badges, 218 in all, each with exact odds.
- Every release from 1.0.0 on has a changelog entry, and the release stage can't pass without one.
- No existing badge changes its rule.

## Non-goals

- Translating the site, or choosing a language.
- Indonesian, Swahili, Vietnamese, Turkish and Tagalog. Deferred by the owner's choice of five.
- Non-English words counting for Real Word, Typo, Autocorrect or any other existing badge.
- EP for streaks or for collecting. It would reward attendance instead of rarity and make percentiles wrong.
- A milestone for collecting all 26 letter badges. A good idea for later. **(call)**

## Anti-goals

- A new roll shows a slur in any of the five languages, even for a moment.
- A language badge names a word that is sexual or anatomical in any of the four new languages, or offers it for a poem. This includes innocent words that become one when their accents are dropped. English badges keep using the English excluded list only, so that innocent English words aren't lost. **(call)**
- A saved roll changes.
- A word list ships without the notice its licence asks for, or under a licence that would bind the rest of the repo.

## Approaches

**What a word in another language earns**

| Approach | Trade-off |
|---|---|
| **A badge per language (chosen by the owner)** | Existing badges keep their rules. Each new badge is on about 1% of rolls |
| Every language counts as a word | Most welcoming, but Real Word would drop from 139,240 EP to about 37,000, and Typo could suggest words the player doesn't know |
| The player picks a language | Best for speakers of other languages, but the same roll would score differently for each person |

**Finding the best Scrabble word (call)**

| Approach | Trade-off |
|---|---|
| **Look up each group of letters (chosen)** | Five letters have only 26 groups of two or more. A table keyed by sorted letters, built from the words already shipped, answers at once |
| Trie | Good for long racks and blank tiles. More code for no gain at five letters |

**Which words count (call)**

| Approach | Trade-off |
|---|---|
| **The full lists (chosen)** | About 1 roll in 30 hides a word. All licences are CC0 or MIT. Some words are obscure, as with Real Word today |
| Familiar words only | About 1 roll in 75. Needs Android's word frequencies, so a third licence |

## Languages

A new badge group, `languages`, shown as "Languages" after Words. It is separate from Words because the game rules say Real Word outranks everything in that group.

Each language has two badges, split as Four-Letter Word and Real Word are in English **(owner)**.

| Language | Hidden four-letter word | EP | Whole roll is a word | EP |
|---|---|---|---|---|
| Spanish | 🌮 Por Favor | 8,228 | 🪅 Fiesta | 111,463 |
| French | 🥐 Ooh La La | 12,917 | 🧀 Magnifique | 203,002 |
| Portuguese | 🏖️ Bom Dia | 8,115 | 🦜 Maravilha | 138,216 |
| German | 🥨 Wunderbar | 7,360 | 🏰 Sehr Gut | 134,757 |

Rules: "Four letters in a row spell a Spanish word." and "All five letters spell a Spanish word." The owner accepts that a whole French word is worth more than an English one, because the French list has fewer five-letter words.

Names and emoji are **(call)**. They aren't flags because Windows shows flags as plain letters, and because a language isn't a country.

- The letters are side by side and read left to right, like every hidden word. A roll can earn both badges, as in English.
- If a roll hides two four-letter words, the one on the left is named. The card says "You found HOLA." and lights those tiles.
- **Accents are dropped:** É becomes E, Ñ becomes N, Ü becomes U, ß becomes SS, Œ becomes OE. The card shows the plain letters, because they match the tiles.
- A word that is also English still counts. A roll can earn several language badges for one word. **(call)**
- The word joins the poem bank, as other found words do.
- **Headline and share text (call):** a roll that is a whole five-letter word in another language says so: "You spelled FUEGO, in Spanish." If it is a word in several, all are named. This comes after Real Word and before the near misses, so such a roll is never called "Pure alphabet soup". Shorter hidden words stay on their badge cards.
- The reveal doesn't change. Its word moment stays English only. **(call)**

### Word lists

| Language | Source | Licence | Words of 4 or 5 letters |
|---|---|---|---|
| Spanish | `lorenbrichter/Words`, `es.txt` | CC0 | 13,464 |
| French | `lorenbrichter/Words`, `fr.txt` | CC0 | 7,626 |
| Portuguese | `fserb/pt-br`, `lexico` and conjugations. Brazilian spelling | MIT | 11,437 |
| German | `enz/german-wordlist`, `words` | CC0 | 11,944 |

- Counts are after dropping accents and applying today's filters, before the new screening.
- Capitalized Portuguese entries are left out, because they are names. German keeps its nouns.
- `app/data/README.md` names each source. The MIT notice is kept beside the list and also ships with the site.
- The CC0 lists say they are loosely based on others. The licence is clear, but where every word first came from is not. This risk is accepted if the owner approves this design.
- The lists add about 41 KB to a compressed download of 163 KB today, if words are grouped by language and share their beginnings. The limit is 50 KB. **(call)**

### Screening

This happens before any new word can appear, and is a task of its own.

1. For each language, gather candidates from public offensive-word lists and compare them with the new words and with every string of three to five letters they contain. These public lists are used on the reviewer's machine only and never committed, because some have share-alike or non-commercial licences.
2. A reviewer for each language sorts the candidates. A second reviewer, who hasn't seen the first one's choices, sorts them again. Differences go to the stricter choice.
3. **Slurs** go in `blocked.rot13.txt`, with their short forms. They can never be rolled.
4. **Sexual and anatomical words** in any of the four new languages go in one new excluded list. No language badge names a word on it, whichever language the word was found in. English badges don't use it.
5. **A slur that also has an innocent meaning is blocked anyway (owner).** If in doubt, block it. This includes the two short English terms that version 1.0.0 left out on purpose.
6. An innocent five-letter word that only contains a blocked term can still be rolled whole, if it is added by hand to `ordinary.txt`, as SPICE was. A word that is itself a slur never goes there. Six familiar English words need this because of step 5. **(call)**
7. The review record says how many rolls and familiar words the new terms cost. The owner is asked first only if a term would make an existing badge impossible to earn.

Nobody writes a term out in a report, log, commit or test. The review record says plainly that agents, not native speakers, did the sorting. If the owner knows a speaker, a check by them is welcome before or after release.

New blocked terms slightly change which rolls are allowed, so all odds are rebuilt.

## New badges

| Badge | Group | Rule | Odds | EP |
|---|---|---|---|---|
| 🅰️ Best Play | values | Your letters can make a word worth 15 points or more in Scrabble. | 3.34% | 2,992 |
| 🦗 Crickets | themes | Nothing to see here. Your only other badges are your letters and All Different or Pair. | 0.112% | 89,028 |
| ☎️ Wrong Number | keyboard | Not a word, but on an old phone it dials the same number as a common one. | 7.93% | 1,260 |
| 🥱 Bored in Math | themes | Every letter can be typed on a calculator held upside down. | 0.494% | 20,260 |
| 🥓 Lunch Order | themes | You have the letters for a BLT or a PBJ, in any order. | 0.606% | 16,511 |
| 🪨 Stepping Stones | words | Your first, middle and last letters spell a word. | 5.44% | 1,839 |
| 🔑 Secret Decoder | words | Not a word, but move every letter the same number of steps along the alphabet and you get a common one. | 0.717% | 13,953 |
| 🐍 Snake | keyboard | Each letter touches the next one on a keyboard. | 0.0876% | 114,115 |
| 🚜 Old MacDonald | themes | Every letter is an E, an I or an O. | 0.00205% | 4,874,549 |

The owner asked for the first two. The other seven are the pick of 28 candidates and are **(call)**, as are all names, emoji and wording.

### Best Play

- Uses any two or more of the letters, in any order, and English words only. No bonus squares.
- The best possible score is 33. 15 or more is on 1 roll in 30. 27.5% of rolls can't make any word.
- Examples, worked out from the shipped words:

| Roll | Best play | Points | Badge |
|---|---|---|---|
| ZTIQU | QUIZ | 22 | Yes |
| HKWAC | WHACK | 17 | Yes |
| ARZBE | ZEBRA | 16 | Yes |
| JKOEB | JOKE | 15 | Yes |
| ZIPLX | ZIP | 14 | No |
| XQJOY | JOY | 13 | No, though all five tiles add up to 31 |
| BXKDV | none | | No |

- The card says "Your best play is ZEBRA, for 16 points." Ties go to the most familiar word, then the first alphabetically. It lights the tiles used, taking the leftmost when a letter repeats.

### Crickets

As first worded, for a roll that earns only letter badges, nobody could ever earn it: every roll earns exactly one of All Different, Pair, Two Pair, Three of a Kind, Full House, Four of a Kind and Five of a Kind. So those seven don't count against it, and neither do the letter badges. Of the seven, only All Different and Pair ever go with it.

- It is judged after every other badge, including the new ones, so its odds change whenever a badge is added.
- **What this does:** these rolls are about the dullest there are. Today most rank near the bottom 1%. With Crickets they earn about 92,000 EP, which is Legendary, around the top 3%. The owner chose this over a looser version, on 1 roll in 87 for 8,673 EP, that would also have ignored No Vowels and Lone Vowel.

### Keyboard layouts

Each layout has two badges **(owner)**. The strings are the first five letters on that keyboard.

| Layout | Exact | Mixed up |
|---|---|---|
| QWERTY: QWERT | ⌨️ QWERTY | 🥛 Spilled QWERTY |
| AZERTY: AZERT | 🗼 AZERTY | 🍷 Spilled AZERTY |
| Colemak: QWFPG | 🧑‍💻 Colemak | 🧃 Spilled Colemak |
| Dvorak: PYFGC | 🎻 Dvorak | 🫗 Spilled Dvorak |

- **Exact** is a jackpot, like RLGDL: one roll each, for 1,184,515,300 EP. Rule: "You rolled QWERT, the first letters on a QWERTY keyboard."
- **Mixed up** is in the Keyboard group. Rule: "You have Q, W, E, R and T, but out of order." It isn't given to the exact roll, as Jumbled Straight isn't given to a Straight. **(call)**
- Mixed up is on 119 rolls, for about 9,950,000 EP and Legendary. Dvorak's is on 113, because a few of its orders contain blocked terms. That gives it about 10,480,000 EP and makes it Mythic.
- The owner named QWERTY, Colemak and Dvorak. AZERTY is added because French is one of the five languages. **(call)**
- German QWERTZ keyboards start with the same five letters as QWERTY, so they have no badge of their own.
- Names and emoji are **(call)**.

### Words these badges name

The rule is that a roll never suggests two different words that are one change away.

- **Wrong Number** names the word Typo names, if it dials the same number. If not, it names the most common match that is more than one change away. If there is none, which is 8,184 rolls, the card names no word, as Fat Finger already does beside Swapped.
- **Secret Decoder** picks its word the same way. Every roll measured has a match that is more than one change away. The card says "Shifted 1 step, it's APPLE." It wraps from Z to A, and gives the smaller number of steps.
- **Best Play** and **Stepping Stones** name words made from the player's own letters. Like Scrambled, they aren't suggestions. `_config/game-rules.md` gets a sentence saying so.

## Changelog

- `CHANGELOG.md` in the root, newest first, in the [Keep a Changelog](https://keepachangelog.com/) style. It is written for people, not copied from commits.
- **1.0.0, 2026-12-31, "Initial release"** covers everything up to commit `774d273`, including the first launch on the evening of 2026-12-30 at the old address. **(call)**
- 1.1.0 is this update. Each entry gives the ruleset version when it changes.
- `stages/05-release/CONTEXT.md` gains a step and an audit check: the changelog has an entry, and `app/package.json` has the same version. A test compares the two.
- `CLAUDE.md`, `README.md` and `_config/engineering.md` say where it is and when to raise which number.
- Tags `v1.0.0` and `v1.1.0` mark the commits. **(call)**
- It is in the repo, not on the site. **(call)**

## Saves and versions

- `RULESET_VERSION` becomes 3. The save's shape doesn't change.
- Rolls already saved keep their badges, EP and tier. They don't gain new badges.
- This holds even if a saved roll contains a term that is blocked now, because a saved roll never changes. The site has been live for a day and such rolls are very rare. **(call)**
- A word the site would name from an old roll is left out if it has been blocked since. The stored save keeps it. **(call, from the review)**
- Badges found so far still count, out of 218.

## Errors

There are no new ones. The lists are part of the page, so nothing new is fetched.

## How it gets built and reviewed

| Part | Can run at the same time as |
|---|---|
| Changelog, tags and stage documents | everything |
| Word lists: import, screening by language, notices | new badges |
| New badges that need no new lists | word lists |
| Language group, badges and headline | waits for the lists |
| Crickets, odds, ruleset version, examples and counts | last, because it depends on every badge |

Each part goes to its own agent with its own files, tests first, and is read by someone who didn't write it.

- **Adversarial review:** slurs and word lists, with one reviewer per language; odds and scoring, with an independent recount; saves from rulesets 1 and 2; screens, phones and accessibility.
- **Collaborative review:** game feel, copy and code clarity, answering each other.

## Done means

- Every check in `_config/engineering.md` passes, and CI passes.
- An independent recount matches the odds of all 218 badges.
- No blocked term appears in any new roll, card, poem bank or reveal frame, tested against the longer lists.
- A roll is scored in under 50 ms, as today's test asks.
- Rolls saved under rulesets 1 and 2 show as they did.
- `CHANGELOG.md` has 1.0.0 and 1.1.0, and the version matches.
- The owner has approved the review record before release.
