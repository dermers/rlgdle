import type { RollRecord } from './types';

export interface NearestWord {
  /** For the result: "Two changes from PICKS." */
  screen: string;
  /** For the share text, or undefined when the tiles already say it. */
  share: string | undefined;
}

type Wording = (word: string) => NearestWord;

const oneChange: Wording = (word) => ({ screen: `One change from ${word}.`, share: `One change from ${word}` });

/** The badges for a whole word in another language, in the order the languages are named. */
const LANGUAGE_WORDS: readonly [badgeId: string, language: string][] = [
  ['fiesta', 'Spanish'],
  ['magnifique', 'French'],
  ['maravilha', 'Portuguese'],
  ['sehr-gut', 'German'],
];

/** A word in several languages names them all. */
function otherLanguages({ badges }: RollRecord): NearestWord | undefined {
  const found = LANGUAGE_WORDS.flatMap(([badgeId, language]) => {
    const word = badges.find(({ id }) => id === badgeId)?.word;
    return word ? [{ word: word.toUpperCase(), language }] : [];
  });
  if (found.length === 0) return undefined;
  const names = found.map(({ language }) => language);
  const last = names.pop()!;
  const list = names.length > 0 ? `${names.join(', ')} and ${last}` : last;
  return { screen: `You spelled ${found[0]!.word}, in ${list}.`, share: `Spells a word in ${list}` };
}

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
export function nearestWord(record: RollRecord): NearestWord {
  const { badges } = record;
  const isEnglish = badges.some(({ id }) => id === 'real-word');
  const elsewhere = isEnglish ? undefined : otherLanguages(record);
  if (elsewhere) return elsewhere;
  for (const [badgeId, wording] of WORDINGS) {
    const word = badges.find(({ id }) => id === badgeId)?.word;
    if (word) return wording(word.toUpperCase());
  }
  return { screen: 'Pure alphabet soup.', share: 'Pure alphabet soup' };
}
