# Word data

| File | What it is |
|---|---|
| `words.txt` | Valid words of two to five letters, from ENABLE (public domain), plus `shawn`, the site's creator |
| `everyday.txt` | Familiar words of four to six letters that typo badges correct to, with their SCOWL size. Smaller sizes are more common |
| `blocked.rot13.txt` | Slurs. A roll containing one can never happen |
| `excluded.rot13.txt` | Words that never count as words, corrections or poem words: sexual violence, explicit sexual and anatomical words, and words that are only offensive in some uses. Ordinary swearing isn't listed |
| `ordinary.txt` | Innocent five-letter words that contain a blocked term, like `spice`. They can be rolled, but only as the whole roll |
| `SCOWL-COPYRIGHT.txt` | SCOWL's licence notice, which must stay with `everyday.txt` |
| `languages/<code>.txt` | Spanish, French, Portuguese and German words of four or five letters, with accents dropped |
| `languages/PT-BR-LICENSE.txt` | The MIT notice, which must stay with `languages/pt.txt` |
| `excluded-languages.rot13.txt` | Sexual and anatomical words in those languages. No language list holds them. English words don't use it |

`public/licenses.txt` ships the MIT and SCOWL notices with the site. Copy a changed notice there too.

The ROT13 files are encoded so that nobody reads them by accident.

## Language lists

| List | Source | Licence |
|---|---|---|
| `es.txt` | [lorenbrichter/Words](https://github.com/lorenbrichter/Words), `Words/es.txt` | CC0 |
| `fr.txt` | [lorenbrichter/Words](https://github.com/lorenbrichter/Words), `Words/fr.txt` | CC0 |
| `pt.txt` | [fserb/pt-br](https://github.com/fserb/pt-br), `lexico` and `conjugações`, Brazilian spelling | MIT |
| `de.txt` | [enz/german-wordlist](https://github.com/enz/german-wordlist), `words` | CC0 |

Capitalized entries are names, so they are left out, except in German, where they are nouns. Plain letters match the tiles: é becomes e, ñ becomes n, ü becomes u, ß becomes ss and œ becomes oe (`scripts/fold.ts`).

| To | Run in `app/`, then `npm run data` |
|---|---|
| Apply a newly blocked or excluded word | `npx tsx scripts/prepare-languages.ts` |
| Bring a word back, or rebuild from scratch | `npx tsx scripts/prepare-languages.ts <es.txt> <fr.txt> <lexico> <conjugações> <german words>` |

## Changing the lists

Edit only the ROT13 files and `ordinary.txt`. After a change to `blocked.rot13.txt`, `excluded.rot13.txt` or `ordinary.txt`, run both scripts. After a change to `excluded-languages.rot13.txt`, run only `prepare-languages.ts`. `prepare-words.ts` builds `words.txt` and `everyday.txt`, so changes made to them by hand are lost.

| To | Run in `app/`, then `npm run data` |
|---|---|
| Apply a newly blocked or excluded word | `npx tsx scripts/prepare-words.ts` |
| Bring a word back, or rebuild from scratch | `npx tsx scripts/prepare-words.ts <enable1.txt> <scowl final folder>`, using the sources below |

- A blocked term must have three to five letters, because a roll has five. Cut longer ones to the part that fits, and block the shortest form that is a slur.
- Blocking a term also blocks every roll that contains it. Check which ordinary words that costs. A five-letter one can go in `ordinary.txt` if it is innocent by itself: never a slur, a plural of one or a respelling.
- After adding to `ordinary.txt`, rebuild both from scratch to bring the word back. If the word is still in the lists, add it before you run the scripts and it stays.
- Raise `RULESET_VERSION` in `src/game/index.ts` if the site has already been released with the old lists.

The words that Finds badges look for, such as animals and foods, are in `src/game/badges/wordLists.ts`.

Sources: [ENABLE](https://github.com/dolph/dictionary), [SCOWL 2020.12.07](http://wordlist.aspell.net/).
