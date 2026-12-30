import type { RollContext, WordLength } from '../context';
import type { CorrectionKind } from '../corrections';
import { decode, encode, stringKey, toNumbers } from '../letters';
import { defineBadges, firstWordStart, tilesCovering, tilesFrom, tilesWhere } from './definition';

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

const TEXT_SPEAK = new Set(
  'LOL OMG WTF BRB IDK TBH SMH IMO BTW AFK FTW FYI IRL LMK NVM ROFL LMAO'
    .split(' ')
    .map((text) => stringKey(encode(toNumbers(text)), text.length)),
);

/** The first piece of text speak in the roll. */
function findTextSpeak(roll: RollContext): { start: number; length: number } | undefined {
  for (let start = 0; start < 3; start++) {
    for (let length = 3; length <= 4 && start + length <= 5; length++) {
      if (TEXT_SPEAK.has(stringKey(encode(roll.letters, start, length), length))) {
        return { start, length };
      }
    }
  }
  return undefined;
}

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
    rule: 'Your letters spell a word when you read them backwards.',
    poem: 'backwards words yesterday undo return',
    test: (roll) =>
      !isPalindrome(roll) && roll.dictionary.isWord(encode(reversed(roll)), 5),
    word: (roll) => decode(encode(reversed(roll)), 5).toLowerCase(),
  },
  {
    name: 'Scrambled',
    emoji: '🍳',
    rule: 'Shuffle your letters and they make a word.',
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
    rule: 'You are one small slip away from an everyday word.',
    poem: 'typo oops almost pencil wobble',
    ...correction('typo'),
  },
  {
    name: 'Autocorrect',
    emoji: '🤖',
    rule: 'You are two small slips away from an everyday word.',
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
    rule: 'You hit the key next door while typing an everyday word.',
    poem: 'fat finger sausage clumsy poke',
    ...correction('fat-finger'),
    tiles: wrongTiles('fat-finger'),
  },
  {
    name: 'Swapped',
    emoji: '🔀',
    rule: 'Switch two letters that sit side by side and you get an everyday word.',
    poem: 'swapped hats twins trade sneaky',
    ...correction('swapped'),
    tiles: wrongTiles('swapped'),
  },
  {
    name: 'Near Miss',
    emoji: '🎯',
    rule: 'Four letters in a row are one small slip away from a four-letter word.',
    poem: 'near miss arrow barely whoosh',
    test: (roll) =>
      !roll.isWord && roll.wordStarts[4].length === 0 && nearMissStart(roll) !== undefined,
    tiles: (roll) => tilesFrom(nearMissStart(roll)!, 4),
    word: (roll) =>
      roll.corrections.find('near-miss', encode(roll.letters, nearMissStart(roll)!, 4)),
  },
  {
    name: 'Text Speak',
    emoji: '💬',
    rule: 'Your roll contains some texting shorthand, like LOL, OMG or BRB.',
    poem: 'text speak thumbs send typing',
    test: (roll) => findTextSpeak(roll) !== undefined,
    tiles: (roll) => {
      const { start, length } = findTextSpeak(roll)!;
      return tilesFrom(start, length);
    },
    word: (roll) => {
      const { start, length } = findTextSpeak(roll)!;
      return textAt(roll, start, length);
    },
  },
]);

function isPalindrome({ letters }: RollContext) {
  return letters[0] === letters[4] && letters[1] === letters[3];
}
