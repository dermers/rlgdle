import { ALPHABET } from '../letters';
import { defineBadges, tilesWhere } from './definition';

/** NATO alphabet, A to Z: name, emoji, then poem words to go with the name. */
const LETTERS: [name: string, emoji: string, poem: string][] = [
  ['Alpha', '🥇', 'apple awkward adventure'],
  ['Bravo', '👏', 'biscuit bear bewildered'],
  ['Charlie', '🍫', 'cheese cactus curious'],
  ['Delta', '✈️', 'dragon dinner dizzy'],
  ['Echo', '🔊', 'elephant escape elegant'],
  ['Foxtrot', '🦊', 'fox fiddle fluffy'],
  ['Golf', '⛳', 'goose grumble gentle'],
  ['Hotel', '🏨', 'hedgehog hover hubbub'],
  ['India', '🐅', 'iguana ink invisible'],
  ['Juliett', '🌹', 'jam jitterbug jealous'],
  ['Kilo', '⚖️', 'kangaroo knit keen'],
  ['Lima', '🦙', 'llama lemon linger'],
  ['Mike', '🎤', 'marmalade moth mysterious'],
  ['November', '🍂', 'noodle nibble nervous'],
  ['Oscar', '🦉', 'owl orange observe'],
  ['Papa', '🥔', 'pickle penguin polite'],
  ['Quebec', '🍁', 'quilt quack quarrel'],
  ['Romeo', '💌', 'raisin rumble romantic'],
  ['Sierra', '🌲', 'spoon sparkle sleepy'],
  ['Tango', '💃', 'teapot tulip tremble'],
  ['Uniform', '🎽', 'umbrella unicycle unusual'],
  ['Victor', '✌️', 'vegetable vanish velvet'],
  ['Whiskey', '🥃', 'walrus wander wicked'],
  ['X-ray', '🦴', 'xylophone xenon skeleton'],
  ['Yankee', '🧢', 'yogurt yawn yellow'],
  ['Zulu', '🦓', 'zebra zigzag zoom'],
];

export const LETTER_BADGES = defineBadges(
  'letters',
  LETTERS.map(([name, emoji, poem], target) => ({
    name,
    emoji,
    rule: `Your roll has at least one ${ALPHABET[target]}.`,
    poem: `${name.toLowerCase()} ${poem}`,
    test: ({ letters }) => letters.includes(target),
    tiles: (roll) => tilesWhere(roll, (letter) => letter === target),
  })),
);
