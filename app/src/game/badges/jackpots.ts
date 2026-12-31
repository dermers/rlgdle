import { defineBadges } from './definition';
import { findWord } from './finder';
import { WORD_LISTS } from './wordLists';

/** Name, emoji, rule, poem words, and the rolls that win it. */
type Row = [name: string, emoji: string, rule: string, poem: string, list: keyof typeof WORD_LISTS];

const JACKPOTS: Row[] = [
  ['Opening Move', '♟️', 'You rolled a favorite first guess from word games, like CRANE or ADIEU.', 'opening move pawn clever guess', 'openers'],
  ['Meet the Maker', '👋', 'You rolled SHAWN, who made RLGdl.', 'meet maker builder handmade howdy', 'makers'],
  ['Name of the Game', '🎪', 'You rolled RLGDL, the name of the game.', 'name game title famous marquee', 'gameName'],
  ['Hello There', '🙋', 'You rolled HELLO.', 'hello there friend beaming wave', 'hello'],
  ['Pure Luck', '🤞', 'You rolled LUCKY.', 'pure luck wish horseshoe chance', 'lucky'],
  ['Extra Cheese', '🍕', 'You rolled PIZZA.', 'extra cheese slice melted delivery', 'pizza'],
  ['Beep Boop', '👾', 'You rolled ROBOT.', 'beep boop gadget metal feelings', 'robot'],
  ['Bingo', '🎱', 'You rolled BINGO.', 'bingo grandma yell winner', 'bingo'],
  ['Level Up', '🆙', 'You rolled LEVEL.', 'level up quest stronger hero', 'level'],
  ['So Meta', '🏅', 'You rolled BADGE, which gets you a badge.', 'so meta badge spiral dream', 'badge'],
  ['Nothing Happens', '🕳️', 'You rolled XYZZY, an old magic word.', 'nothing happens magic cave silence', 'xyzzy'],
  ['QWERTY', '⌨️', 'You rolled QWERT, the first letters on a QWERTY keyboard.', 'qwerty typist clatter keys desk', 'qwerty'],
  ['AZERTY', '🗼', 'You rolled AZERT, the first letters on an AZERTY keyboard.', 'azerty typist tower bonjour boulevard', 'azerty'],
  ['Colemak', '🧑‍💻', 'You rolled QWFPG, the first letters on a Colemak keyboard.', 'colemak keys efficient fingers glide', 'colemak'],
  ['Dvorak', '🎻', 'You rolled PYFGC, the first letters on a Dvorak keyboard.', 'dvorak keys violin symphony maestro', 'dvorak'],
];

export const JACKPOT_BADGES = defineBadges(
  'jackpots',
  JACKPOTS.map(([name, emoji, rule, poem, list]) => ({
    name,
    emoji,
    rule,
    poem,
    ...findWord(WORD_LISTS[list]),
  })),
);
