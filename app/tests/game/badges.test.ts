import { describe, expect, it } from 'vitest';
import { BADGES } from '../../src/game';
import { EXAMPLES } from './badgeExamples';
import { badge, ids } from './support';

const NATO = [
  'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india',
  'juliett', 'kilo', 'lima', 'mike', 'november', 'oscar', 'papa', 'quebec', 'romeo', 'sierra',
  'tango', 'uniform', 'victor', 'whiskey', 'x-ray', 'yankee', 'zulu',
];

describe('badge rules', () => {
  it.each(Object.values(EXAMPLES).flat())('%s', (id, earns, misses) => {
    for (const roll of earns) expect(ids(roll), `${roll} should earn it`).toContain(id);
    for (const roll of misses) expect(ids(roll), `${roll} should miss it`).not.toContain(id);
  });

  it('has an example for every badge outside the letters group, in catalog order', () => {
    const others = BADGES.filter((info) => info.group !== 'letters');
    expect(others.map(({ group, id }) => [group, id])).toEqual(
      Object.entries(EXAMPLES).flatMap(([group, examples]) => examples.map(([id]) => [group, id])),
    );
  });

  it('has a letter badge for each letter', () => {
    expect(BADGES.filter((info) => info.group === 'letters').map((info) => info.id)).toEqual(NATO);
    expect(ids('AZQAX').filter((id) => NATO.includes(id)).sort()).toEqual([
      'alpha', 'quebec', 'x-ray', 'zulu',
    ]);
    expect(badge('AZQAX', 'alpha')?.tiles).toEqual([0, 3]);
  });
});

describe('badge tiles and words', () => {
  it.each([
    ['XCATQ', 'three-letter-word', [1, 2, 3], 'cat'],
    ['XCATQ', 'text-speak', undefined, undefined],
    ['XLOLX', 'text-speak', [1, 2, 3], 'lol'],
    ['NEEUQ', 'backwords', [0, 1, 2, 3, 4], 'queen'],
    ['CRANE', 'opening-move', [0, 1, 2, 3, 4], 'crane'],
    ['SHAWN', 'meet-the-maker', [0, 1, 2, 3, 4], 'shawn'],
    ['XRNGX', 'house-special', [1, 2, 3], undefined],
    ['XCATX', 'petting-zoo', [1, 2, 3], 'cat'],
    ['XPEAR', 'snack-time', [1, 2, 3, 4], 'pear'],
    ['XHIXX', 'small-talk', [1, 2], 'hi'],
    ['XAUNT', 'family-reunion', [1, 2, 3, 4], 'aunt'],
    ['HELPX', 'sos', [0, 1, 2, 3], 'help'],
    ['XXDOX', 'do-re-mi', [2, 3], 'do'],
    ['XXCAX', 'road-trip', [2, 3], undefined],
    ['ABCAB', 'chorus', [0, 1, 3, 4], undefined],
    ['ABBBC', 'club-sandwich', [1, 2, 3], undefined],
    ['XABBA', 'dancing-queen', [1, 2, 3, 4], undefined],
    ['XFGXX', 'six-seven', [1, 2], undefined],
    ['XAEIX', 'yodel', [1, 2, 3], undefined],
    ['QWING', 'happening-now', [2, 3, 4], undefined],
    ['REQWX', 'try-again', [0, 1], undefined],
    ['XJANX', 'save-the-date', [1, 2, 3], undefined],
    ['HELLO', 'swear-jar', [0, 1, 2, 3], 'hell'],
    ['XYZZY', 'nothing-happens', [0, 1, 2, 3, 4], 'xyzzy'],
    ['ABACA', 'hopscotch', [0, 2, 4], undefined],
    ['QXOXW', 'hugs-and-kisses', [1, 2, 3], undefined],
    ['QAXZW', 'a-to-z', [1, 3], undefined],
    ['JQAAX', 'high-stakes', [0, 1, 4], undefined],
    ['QUEEM', 'typo', [0, 1, 2, 3, 4], 'queen'],
    ['QUEEM', 'fat-finger', [4], 'queen'],
    ['QEUEN', 'swapped', [1, 2], 'queen'],
    ['WOXDZ', 'near-miss', [0, 1, 2, 3], 'word'],
    ['QUEEN', 'real-word', [0, 1, 2, 3, 4], 'queen'],
    ['QUEEN', 'double-letter', [2, 3], undefined],
    ['ABXKQ', 'neighbors', [0, 1], undefined],
    ['XABCQ', 'abc', [1, 2, 3], undefined],
    ['XEWQX', 'key-slide', [1, 2, 3], undefined],
    ['ABCDA', 'bookends', [0, 4], undefined],
    ['LEVEL', 'two-pair', [0, 1, 3, 4], undefined],
    ['AABCA', 'three-of-a-kind', [0, 1, 4], undefined],
    ['BCDFA', 'lone-vowel', [4], undefined],
  ])('%s earns %s', (roll, id, tiles, word) => {
    expect(badge(roll, id)?.tiles).toEqual(tiles);
    expect(badge(roll, id)?.word).toBe(word);
  });
});
