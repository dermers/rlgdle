import { readFileSync } from 'node:fs';

export const rot13 = (text: string) =>
  text.replace(/[a-z]/g, (letter) =>
    String.fromCharCode(((letter.charCodeAt(0) - 97 + 13) % 26) + 97),
  );

/** Reads a one-term-per-line ROT13 list, skipping # comments. Returns decoded terms. */
export const readRot13List = (path: string) =>
  readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line && !line.startsWith('#'))
    .map(rot13);
