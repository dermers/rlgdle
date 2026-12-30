import { containsBlocked } from '../../game';

/** Spinning frames shown before each letter locks. */
export const FRAMES_PER_LETTER = 14;

const TRIES = 60;
const ALPHABET = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

/** How many letters, from the left, are final in a given frame. */
export function lockedCount(frameIndex: number): number {
  return Math.min(5, Math.floor(frameIndex / FRAMES_PER_LETTER));
}

/**
 * How many letters show as final. A few ordinary words, like SPICE, contain a blocked term.
 * Before it could stand alone, the rest of the word locks with it.
 */
export function settledCount(letters: string, locked: number): number {
  return containsBlocked(letters.slice(0, locked)) ? letters.length : locked;
}

/**
 * Every frame of the letter reveal, ending on the roll itself.
 * A frame is redrawn if its letters, locked and spinning together, spell a blocked term.
 */
export function revealFrames(letters: string, random: (max: number) => number): string[][] {
  const frames: string[][] = [];
  for (let index = 0; index < letters.length * FRAMES_PER_LETTER; index += 1) {
    frames.push(spinningFrame(letters, settledCount(letters, lockedCount(index)), random));
  }
  frames.push([...letters]);
  return frames;
}

function spinningFrame(letters: string, locked: number, random: (max: number) => number): string[] {
  const fixed = letters.slice(0, locked);
  const spinning = letters.length - locked;
  if (spinning === 0) return [...letters];
  for (let attempt = 0; attempt < TRIES; attempt += 1) {
    const text = fixed + Array.from({ length: spinning }, () => ALPHABET[random(26)]).join('');
    if (!containsBlocked(text)) return [...text];
  }
  // Only reachable with a random source that is stuck. The roll itself is always fit to show.
  const filler = ALPHABET.map((letter) => fixed + letter.repeat(spinning)).find((text) => !containsBlocked(text));
  return [...(filler ?? letters)];
}
