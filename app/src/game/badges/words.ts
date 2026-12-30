import type { RollContext, WordLength } from '../context';
import type { CorrectionKind } from '../corrections';
import { decode, encode, stringKey, toNumbers } from '../letters';
import { defineBadges, firstWordStart, tilesCovering, tilesFrom, tilesWhere } from './definition';
import { findLetters } from './finder';

const textAt = (roll: RollContext, start: number, length: number) =>
  decode(encode(roll.letters, start, length), length).toLowerCase();

const reversed = (roll: RollContext) => [...roll.letters].reverse();

const containsWord = (length: WordLength) => ({
  test: (roll: RollContext) => roll.wordStarts[length].length > 0,
  tiles: (roll: RollContext) => tilesFrom(firstWordStart(roll, length), length),
  word: (roll: RollContext) => textAt(roll, firstWordStart(roll, length), length),
});

const correction = (kind: CorrectionKind) => ({
  test: (roll: RollContext) => !roll.isWord && roll.corrections.has(kind, roll.code),
  word: (roll: RollContext) => roll.corrections.find(kind, roll.code),
});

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
    rule: "Read backwards, your letters spell a word, and they aren't a palindrome.",
    poem: 'backwards words yesterday undo return',
    test: (roll) =>
      !isPalindrome(roll) && roll.dictionary.isWord(encode(reversed(roll)), 5),
    word: (roll) => decode(encode(reversed(roll)), 5).toLowerCase(),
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
    rule: 'There is a four-letter word in there.',
    poem: 'four letter word mutter blush',
    ...containsWord(4),
  },
  {
    name: 'Three-Letter Word',
    emoji: '🐈',
    rule: 'There is a three-letter word in there.',
    poem: 'three word cat hat sat',
    ...containsWord(3),
  },
  {
    name: 'Two-Letter Word',
    emoji: '🐜',
    rule: 'There is a two-letter word in there.',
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
    rule: 'Not a word, but one small slip away from an everyday one.',
    poem: 'typo oops almost pencil wobble',
    ...correction('typo'),
  },
  {
    name: 'Autocorrect',
    emoji: '🤖',
    rule: 'Not a word, but two small slips away from an everyday one.',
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
    rule: 'Not a word, but swap one letter for a key next door and you get an everyday one.',
    poem: 'fat finger sausage clumsy poke',
    ...correction('fat-finger'),
    tiles: wrongTiles('fat-finger'),
  },
  {
    name: 'Swapped',
    emoji: '🔀',
    rule: 'Not a word, but switch two side-by-side letters and you get an everyday one.',
    poem: 'swapped hats twins trade sneaky',
    ...correction('swapped'),
    tiles: wrongTiles('swapped'),
  },
  {
    name: 'Near Miss',
    emoji: '🎯',
    rule: 'Not a word, and no four-letter word inside, but four letters in a row are one small slip from an everyday one.',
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
    rule: 'Your roll ends in ING.',
    poem: 'happening now ticking hurry urgent',
    ...endsWith('ING'),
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
    rule: 'Your roll starts with KN, GN, PS, PT or WR, where the first letter stays silent.',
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
]);

function isPalindrome({ letters }: RollContext) {
  return letters[0] === letters[4] && letters[1] === letters[3];
}
