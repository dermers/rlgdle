import { POWERS } from './letters';

/**
 * Visits every string one edit away: a wrong, missing or extra letter, or two neighbors swapped.
 * Only results from minLength to maxLength letters are visited. Some come up more than once, and
 * the original string is among them.
 *
 * The rule is symmetric, so it can search outward from a roll or from a word.
 */
export function forEachEdit(
  code: number,
  length: number,
  minLength: number,
  maxLength: number,
  visit: (code: number, length: number) => void,
): void {
  const sameLength = length >= minLength && length <= maxLength;
  const canRemove = length > minLength && length - 1 <= maxLength;
  const canInsert = length < maxLength && length + 1 >= minLength;

  // `place` is the value of the letter's position: 1 for the last letter, 26 for the one before.
  for (let position = 0; position < length; position++) {
    const place = POWERS[position]!;
    const after = code % place;
    const upTo = Math.floor(code / place);
    const letter = upTo % 26;
    const before = Math.floor(upTo / 26);

    if (sameLength) {
      const without = code - letter * place;
      for (let other = 0; other < 26; other++) visit(without + other * place, length);
      if (position + 1 < length) {
        const left = before % 26;
        visit(code + (left - letter) * place + (letter - left) * place * 26, length);
      }
    }
    if (canRemove) visit(before * place + after, length - 1);
  }

  if (canInsert) {
    for (let position = 0; position <= length; position++) {
      const place = POWERS[position]!;
      const after = code % place;
      const start = Math.floor(code / place) * place * 26 + after;
      for (let letter = 0; letter < 26; letter++) visit(start + letter * place, length + 1);
    }
  }
}
