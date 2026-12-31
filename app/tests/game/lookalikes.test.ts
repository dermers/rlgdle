import { describe, expect, it } from 'vitest';
import { encode, toNumbers } from '../../src/game/letters';
import { createLookalikes, nameApart, shiftSteps } from '../../src/game/lookalikes';

// Most common first, as the everyday list is. Four and six letter words must be ignored.
const { sameNumber, shifted } = createLookalikes([
  'good',
  'hello',
  'gone',
  'apple',
  'home',
  'idkkn',
  'bqqmf',
  'banana',
]);
const codeOf = (roll: string) => encode(toNumbers(roll));

describe('words on the same phone keys', () => {
  it('finds a word typed with the same keys', () => {
    expect(sameNumber(toNumbers('GDKKN'))).toEqual(['hello', 'idkkn']);
  });

  it('includes the roll itself when it is a word, most common first', () => {
    expect(sameNumber(toNumbers('IDKKN'))).toEqual(['hello', 'idkkn']);
  });

  it('is empty when no word uses those keys, and ignores other lengths', () => {
    expect(sameNumber(toNumbers('QXZJV'))).toEqual([]);
    expect(sameNumber(toNumbers('GOOD'))).toEqual([]);
  });
});

describe('words shifted along the alphabet', () => {
  it('finds a word every letter is the same number of steps from', () => {
    expect(shifted(toNumbers('CRRNG'))).toEqual(['apple', 'bqqmf']);
  });

  it('leaves out the roll itself, which is no steps away', () => {
    expect(shifted(toNumbers('BQQMF'))).toEqual(['apple']);
    expect(shifted(toNumbers('APPLE'))).toEqual(['bqqmf']);
    expect(shifted(toNumbers('HELLO'))).toEqual([]);
  });

  it('wraps from the end of the alphabet to the start', () => {
    expect(shifted(toNumbers('ZOOKD'))).toEqual(['apple', 'bqqmf']);
  });

  it('is empty when no word has that pattern', () => {
    expect(shifted(toNumbers('QXZJV'))).toEqual([]);
  });
});

describe('the word a badge names', () => {
  const roll = codeOf('HELLP');

  it('is the typo word when it is a candidate', () => {
    expect(nameApart(['apple', 'hello'], roll, 'hello')).toBe('hello');
  });

  it('otherwise skips candidates one change away', () => {
    expect(nameApart(['hello', 'apple', 'gone'], roll, 'help')).toBe('apple');
    expect(nameApart(['ehllp', 'apple'], roll, undefined)).toBe('apple');
  });

  it('is nothing when only candidates one change away are left, the roll among them', () => {
    expect(nameApart(['hello', 'hellp'], roll, undefined)).toBeUndefined();
    expect(nameApart([], roll, 'hello')).toBeUndefined();
  });
});

describe('steps between a roll and a word', () => {
  it('counts the shorter way round', () => {
    expect(shiftSteps('BQQMF', 'apple')).toBe(-1);
    expect(shiftSteps('ZABCD', 'abcde')).toBe(1);
    expect(shiftSteps('ABCDE', 'zabcd')).toBe(-1);
    expect(shiftSteps('NCCYR', 'apple')).toBe(13);
  });
});
