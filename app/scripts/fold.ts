// Letters that Unicode doesn't split into a plain letter and an accent.
const SPELLED_OUT: Record<string, string> = { ß: 'ss', œ: 'oe', æ: 'ae' };

/** A word as the tiles can spell it: lowercase, with accents dropped. */
export const fold = (word: string): string =>
  word
    .toLowerCase()
    .replace(/[ßœæ]/g, (letter) => SPELLED_OUT[letter]!)
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
