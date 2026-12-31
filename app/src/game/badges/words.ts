import type { RollContext, WordLength } from '../context';
import type { CorrectionKind } from '../corrections';
import { decode, encode, stringKey, toNumbers } from '../letters';
import { nameApart } from '../lookalikes';
import { defineBadges, firstWordStart, tilesCovering, tilesFrom, tilesWhere } from './definition';
import { findLetters } from './finder';

export const textAt = (roll: RollContext, start: number, length: number) =>
  decode(encode(roll.letters, start, length), length).toLowerCase();

const reversed = (roll: RollContext) => [...roll.letters].reverse();

const BACKWARDS_PLACES = [
  { start: 0, length: 5 },
  { start: 0, length: 4 },
  { start: 1, length: 4 },
];

/** The longest word spelled from right to left, unless it reads the same both ways. */
function findBackwards(roll: RollContext) {
  const mirrored = reversed(roll);
  return BACKWARDS_PLACES.find(({ start, length }) => {
    const backwards = encode(mirrored, 5 - start - length, length);
    return (
      backwards !== encode(roll.letters, start, length) &&
      roll.dictionary.isWord(backwards, length)
    );
  });
}

const containsWord = (length: WordLength) => ({
  test: (roll: RollContext) => roll.wordStarts[length].length > 0,
  tiles: (roll: RollContext) => tilesFrom(firstWordStart(roll, length), length),
  word: (roll: RollContext) => textAt(roll, firstWordStart(roll, length), length),
});

const correction = (kind: CorrectionKind) => ({
  test: (roll: RollContext) => !roll.isWord && roll.corrections.has(kind, roll.code),
  word: (roll: RollContext) => roll.corrections.find(kind, roll.code),
});

/** The word Typo names: the same as the badge for that kind of mistake, so a roll never suggests two. */
export const typoWord = ({ corrections, code }: RollContext) =>
  corrections.find('swapped', code) ??
  corrections.find('fat-finger', code) ??
  corrections.find('typo', code);

/** The tiles that would have to change to make the word. */
const wrongTiles = (kind: CorrectionKind) => (roll: RollContext) => {
  const word = toNumbers(roll.corrections.find(kind, roll.code)!);
  return tilesWhere(roll, (letter, tile) => letter !== word[tile]);
};

/** Every three-letter and four-letter word in the roll, as one number each. */
function shortWords(roll: RollContext): Set<number> {
  const keys = new Set<number>();
  for (const length of [3, 4] as const) {
    for (const start of roll.wordStarts[length]) {
      keys.add(stringKey(encode(roll.letters, start, length), length));
    }
  }
  return keys;
}

const nearMissStart = (roll: RollContext) =>
  [0, 1].find((start) => roll.corrections.has('near-miss', encode(roll.letters, start, 4)));

const startsWith = (text: string) => {
  const wanted = toNumbers(text);
  return {
    test: ({ letters }: RollContext) => wanted.every((letter, i) => letters[i] === letter),
    tiles: () => tilesFrom(0, wanted.length),
  };
};

const endsWith = (text: string) => {
  const wanted = toNumbers(text);
  const start = 5 - wanted.length;
  return {
    test: ({ letters }: RollContext) => wanted.every((letter, i) => letters[start + i] === letter),
    tiles: () => tilesFrom(start, wanted.length),
  };
};

/** The first, middle and last letters as one code. */
const leapCode = ({ letters }: RollContext) =>
  (letters[0]! * 26 + letters[2]!) * 26 + letters[4]!;

/** First pairs of letters where the first one isn't pronounced, as in KNEE. */
const SILENT_STARTS = new Set(['KN', 'GN', 'PS', 'PT', 'WR'].map((pair) => encode(toNumbers(pair))));

export const WORD_BADGES = defineBadges('words', [
  {
    name: 'Real Word',
    emoji: '👑',
    rule: 'All five letters spell a word.',
    poem: 'real word crown speak true',
    test: (roll) => roll.isWord,
    word: (roll) => textAt(roll, 0, 5),
  },
  {
    name: 'Backwords',
    emoji: '🔙',
    rule: 'Read right to left, four or more letters in a row spell a different word.',
    poem: 'backwards words yesterday undo return',
    test: (roll) => findBackwards(roll) !== undefined,
    tiles: (roll) => {
      const { start, length } = findBackwards(roll)!;
      return tilesFrom(start, length);
    },
    word: (roll) => {
      const { start, length } = findBackwards(roll)!;
      return decode(encode(reversed(roll), 5 - start - length, length), length).toLowerCase();
    },
  },
  {
    name: 'Scrambled',
    emoji: '🍳',
    rule: 'Not a word, but you can shuffle the letters into one.',
    poem: 'scrambled eggs breakfast tumble whisk',
    test: (roll) => !roll.isWord && roll.dictionary.hasAnagram(roll.letters),
    word: (roll) => roll.dictionary.anagram(roll.letters),
  },
  {
    name: 'Four-Letter Word',
    emoji: '🗯️',
    rule: 'Four letters in a row spell a word.',
    poem: 'four letter word mutter blush',
    ...containsWord(4),
  },
  {
    name: 'Three-Letter Word',
    emoji: '🐈',
    rule: 'Three letters in a row spell a word.',
    poem: 'three word cat hat sat',
    ...containsWord(3),
  },
  {
    name: 'Two-Letter Word',
    emoji: '🐜',
    rule: 'Two letters side by side spell a word.',
    poem: 'two word tiny ant whisper',
    ...containsWord(2),
  },
  {
    name: 'Double Feature',
    emoji: '🎬',
    rule: 'Two different words of three or four letters are hiding in your roll.',
    poem: 'double feature popcorn matinee applause',
    test: (roll) => shortWords(roll).size >= 2,
    tiles: (roll) => {
      const covered = new Set(
        ([3, 4] as const).flatMap((length) => tilesCovering(roll.wordStarts[length], length)),
      );
      return tilesWhere(roll, (_, tile) => covered.has(tile));
    },
  },
  {
    name: 'Compound',
    emoji: '🧱',
    rule: 'Your roll is a two-letter word and a three-letter word stuck together.',
    poem: 'compound brick glue sandwich together',
    test: ({ wordStarts }) =>
      (wordStarts[2].includes(0) && wordStarts[3].includes(2)) ||
      (wordStarts[3].includes(0) && wordStarts[2].includes(3)),
  },
  {
    name: 'Typo',
    emoji: '✏️',
    rule: 'Not a word, but one change away from a common word.',
    poem: 'typo oops almost pencil wobble',
    ...correction('typo'),
    word: typoWord,
  },
  {
    name: 'Autocorrect',
    emoji: '🤖',
    rule: 'Not a word, but two changes away from a common word.',
    poem: 'autocorrect robot meant politely ducking',
    ...correction('autocorrect'),
    test: (roll) =>
      !roll.isWord &&
      !roll.corrections.has('typo', roll.code) &&
      roll.corrections.has('autocorrect', roll.code),
  },
  {
    name: 'Fat Finger',
    emoji: '🌭',
    rule: 'Not a word, but change one letter to the key next door and you get a common one.',
    poem: 'fat finger sausage clumsy poke',
    ...correction('fat-finger'),
    // Swapped names the word when a roll earns both.
    word: ({ corrections, code }) =>
      corrections.has('swapped', code) ? undefined : corrections.find('fat-finger', code),
    tiles: wrongTiles('fat-finger'),
  },
  {
    name: 'Swapped',
    emoji: '🔀',
    rule: 'Not a word, but swap two side-by-side letters and you get a common one.',
    poem: 'swapped hats twins trade sneaky',
    ...correction('swapped'),
    tiles: wrongTiles('swapped'),
  },
  {
    name: 'Near Miss',
    emoji: '🎯',
    rule: 'So close: four letters in a row are one change from a common four-letter word.',
    poem: 'near miss arrow barely whoosh',
    test: (roll) =>
      !roll.isWord && roll.wordStarts[4].length === 0 && nearMissStart(roll) !== undefined,
    tiles: (roll) => tilesFrom(nearMissStart(roll)!, 4),
    word: (roll) =>
      roll.corrections.find('near-miss', encode(roll.letters, nearMissStart(roll)!, 4)),
  },
  {
    name: 'More Than One',
    emoji: '➕',
    rule: 'Your roll ends in S, like a plural.',
    poem: 'more one several crowd extra',
    ...endsWith('S'),
  },
  {
    name: 'Been There',
    emoji: '📸',
    rule: 'Your roll ends in ED, as if it already happened.',
    poem: 'been there souvenir remembered once',
    ...endsWith('ED'),
  },
  {
    name: 'Happening Now',
    emoji: '⏰',
    rule: 'Your roll ends in NG, like RUNNING.',
    poem: 'happening now ticking hurry urgent',
    ...endsWith('NG'),
  },
  {
    name: 'Even Better',
    emoji: '📈',
    rule: 'Your roll ends in ER.',
    poem: 'even better bigger shinier louder',
    ...endsWith('ER'),
  },
  {
    name: 'Quite Frankly',
    emoji: '🧐',
    rule: 'Your roll ends in LY.',
    poem: 'quite frankly truly madly monocle',
    ...endsWith('LY'),
  },
  {
    name: 'Try Again',
    emoji: '🔄',
    rule: 'Your roll starts with RE.',
    poem: 'try again repeat stubborn encore',
    ...startsWith('RE'),
  },
  {
    name: 'Undone',
    emoji: '🧵',
    rule: 'Your roll starts with UN.',
    poem: 'undone unravel thread loose sweater',
    ...startsWith('UN'),
  },
  {
    name: 'Silent Partner',
    emoji: '🕵️',
    rule: 'Starts with a silent letter: KN, GN, PS, PT or WR.',
    poem: 'silent partner knock shadow mime',
    test: ({ letters }) => SILENT_STARTS.has(encode(letters, 0, 2)),
    tiles: () => [0, 1],
  },
  {
    name: 'Quiet Please',
    emoji: '🤫',
    rule: 'Your roll contains SH.',
    poem: 'quiet please library hush whispering',
    ...findLetters(['SH']),
  },
  {
    name: 'Leapfrog',
    emoji: '🐸',
    rule: 'Your first, middle and last letters spell a word.',
    poem: 'leapfrog hop lily pond ribbit',
    test: (roll) => roll.dictionary.isWord(leapCode(roll), 3),
    tiles: () => [0, 2, 4],
    word: (roll) => decode(leapCode(roll), 3).toLowerCase(),
  },
  {
    name: 'Secret Decoder',
    emoji: '🔑',
    rule: 'Not a word, but move every letter the same number of steps along the alphabet and you get a common one.',
    poem: 'secret decoder cipher spy whisper',
    test: (roll) => !roll.isWord && roll.dictionary.lookalikes.shifted(roll.letters).length > 0,
    word: (roll) =>
      nameApart(roll.dictionary.lookalikes.shifted(roll.letters), roll.code, typoWord(roll)),
  },
]);
