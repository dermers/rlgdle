import { ALPHABET, encode, ROLL_LENGTH, stringKey } from './letters';

export type Guard = (letters: readonly number[]) => boolean;

/**
 * Finds blocked terms anywhere in a run of letters, reading forwards.
 * Terms arrive as string keys so that no readable list is shipped.
 */
export function createGuard(blocked: readonly number[]): Guard {
  const keys = new Set(blocked);
  return (letters) => {
    for (let start = 0; start < letters.length; start++) {
      let code = 0;
      for (let length = 1; length <= ROLL_LENGTH && start + length <= letters.length; length++) {
        const letter = letters[start + length - 1]!;
        // Anything that isn't a letter breaks the run.
        if (letter < 0) break;
        code = code * 26 + letter;
        if (keys.has(stringKey(code, length))) return true;
      }
    }
    return false;
  };
}

/**
 * Decides which rolls can't happen: any with a blocked term in it, unless all five letters
 * together are one of the ordinary words that happen to contain one.
 */
export function createRollGuard(data: { blocked: readonly number[]; ordinary: readonly number[] }): Guard {
  const hasBlockedTerm = createGuard(data.blocked);
  const ordinary = new Set(data.ordinary);
  return (letters) => hasBlockedTerm(letters) && !ordinary.has(encode(letters));
}

/** A fair whole number from 0 up to, but not including, max. */
export function secureRandom(max: number): number {
  const limit = Math.floor(2 ** 32 / max) * max;
  const draw = new Uint32Array(1);
  do crypto.getRandomValues(draw);
  while (draw[0]! >= limit);
  return draw[0]! % max;
}

/** Five random letters. A blocked roll is redrawn whole, so allowed rolls stay equally likely. */
export function drawLetters(isBlocked: Guard, random: (max: number) => number): string {
  let letters: number[];
  do letters = Array.from({ length: ROLL_LENGTH }, () => random(26));
  while (isBlocked(letters));
  return letters.map((letter) => ALPHABET[letter]).join('');
}

