import type { RollRecord } from './types';

export interface NearestWord {
  /** For the result: "Two changes from PICKS." */
  screen: string;
  /** For the share text, or undefined when the tiles already say it. */
  share: string | undefined;
  /** The word in `screen` that isn't English, and the first language it belongs to. */
  foreign?: { word: string; language: string };
}

type Wording = (word: string) => NearestWord;

const oneChange: Wording = (word) => ({ screen: `One change from ${word}.`, share: `One change from ${word}` });

/** The badges for a whole word in another language, in the order the languages are named. */
const LANGUAGE_WORDS: readonly [badgeId: string, name: string, language: string][] = [
  ['fiesta', 'Spanish', 'es'],
  ['magnifique', 'French', 'fr'],
  ['maravilha', 'Portuguese', 'pt'],
  ['sehr-gut', 'German', 'de'],
];

/** A word in several languages names them all. */
function otherLanguages({ badges }: RollRecord): NearestWord | undefined {
  const found = LANGUAGE_WORDS.flatMap(([badgeId, name, language]) => {
    const word = badges.find(({ id }) => id === badgeId)?.word;
    return word ? [{ word: word.toUpperCase(), name, language }] : [];
  });
  if (found.length === 0) return undefined;
  const names = found.map(({ name }) => name);
  const last = names.pop()!;
  const list = names.length > 0 ? `${names.join(', ')} and ${last}` : last;
  const { word, language } = found[0]!;
  return { screen: `You spelled ${word}, in ${list}.`, share: `Spells a word in ${list}`, foreign: { word, language } };
}

/** By badge ID, closest first. The first one the roll earned is used. */
const WORDINGS: readonly [badgeId: string, wording: Wording][] = [
  ['real-word', (word) => ({ screen: `You spelled ${word}.`, share: undefined })],
  ['swapped', oneChange],
  ['fat-finger', oneChange],
  ['typo', oneChange],
  ['scrambled', (word) => ({ screen: `Shuffle it and you get ${word}.`, share: `Shuffles into ${word}` })],
  ['secret-decoder', (word) => ({ screen: `Shift every letter and you get ${word}.`, share: `Shifts into ${word}` })],
  ['autocorrect', (word) => ({ screen: `Two changes from ${word}.`, share: `Two changes from ${word}` })],
  [
    'wrong-number',
    (word) => ({ screen: `On an old phone, it dials the same as ${word}.`, share: `Dials the same as ${word}` }),
  ],
];

/** How close the roll came to a word. Needs only the saved record. */
export function nearestWord(record: RollRecord): NearestWord {
  const { badges } = record;
  if (badges.some(({ id }) => id === 'crickets')) return { screen: 'Nothing but crickets.', share: 'Nothing but crickets' };
  const isEnglish = badges.some(({ id }) => id === 'real-word');
  const elsewhere = isEnglish ? undefined : otherLanguages(record);
  if (elsewhere) return elsewhere;
  for (const [badgeId, wording] of WORDINGS) {
    const word = badges.find(({ id }) => id === badgeId)?.word;
    if (word) return wording(word.toUpperCase());
  }
  return { screen: 'Pure alphabet soup.', share: 'Pure alphabet soup' };
}
