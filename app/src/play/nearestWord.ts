import type { RollRecord } from './types';

export interface NearestWord {
  /** For the result: "Two changes from PICKS." */
  screen: string;
  /** For the share text, or undefined when the tiles already say it. */
  share: string | undefined;
}

type Wording = (word: string) => NearestWord;

const oneChange: Wording = (word) => ({ screen: `One change from ${word}.`, share: `One change from ${word}` });

/** By badge ID, closest first. The first one the roll earned is used. */
const WORDINGS: readonly [badgeId: string, wording: Wording][] = [
  ['real-word', (word) => ({ screen: `You spelled ${word}.`, share: undefined })],
  ['swapped', oneChange],
  ['fat-finger', oneChange],
  ['typo', oneChange],
  ['scrambled', (word) => ({ screen: `Shuffle it and you get ${word}.`, share: `Shuffles into ${word}` })],
  ['autocorrect', (word) => ({ screen: `Two changes from ${word}.`, share: `Two changes from ${word}` })],
];

/** How close the roll came to a word. Needs only the saved record. */
export function nearestWord({ badges }: RollRecord): NearestWord {
  for (const [badgeId, wording] of WORDINGS) {
    const word = badges.find(({ id }) => id === badgeId)?.word;
    if (word) return wording(word.toUpperCase());
  }
  return { screen: 'Pure alphabet soup.', share: 'Pure alphabet soup' };
}
