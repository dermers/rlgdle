import { describe, expect, it } from 'vitest';
import { BADGES } from '../../src/game';
import { badge, blockedTerms, excludedWords, ids } from './support';

/** Badge, rolls that earn it, rolls that only just miss. */
const EXAMPLES: [id: string, earns: string[], misses: string[]][] = [
  ['real-word', ['QUEEN', 'SHAWN'], ['QUEEM']],
  ['backwords', ['NEEUQ'], ['LEVEL', 'QUEEN']],
  ['scrambled', ['QUENE'], ['QUEEN', 'QUENX']],
  ['four-letter-word', ['WORDQ', 'QWORD'], ['WOXRD']],
  ['three-letter-word', ['CATXQ', 'XCATQ', 'XQCAT'], ['CAXTQ']],
  ['two-letter-word', ['XATXQ'], ['BTVCD']],
  ['double-feature', ['CARTQ'], ['CATXQ']],
  ['compound', ['ATCAT', 'CATAT'], ['ATCAX']],
  ['typo', ['QUEEM', 'QUEEB'], ['QUEEN', 'QUEMM']],
  ['autocorrect', ['QUEMM'], ['QUEEN', 'QUEEM', 'QXZJV']],
  ['fat-finger', ['QUEEM'], ['QUEEZ', 'QUEEN']],
  ['swapped', ['QEUEN', 'QUENE'], ['QNEEU', 'QUEEN']],
  ['near-miss', ['WOXDZ'], ['WORDQ', 'QXZJV', 'QUEEN']],
  ['text-speak', ['XLOLX', 'ROFLX', 'XLMAO', 'WTFQQ'], ['XLXOL']],
  ['all-different', ['QWERT'], ['QWERQ']],
  ['pair', ['QWERQ'], ['QWEWQ', 'QWERT', 'QQQWE']],
  ['two-pair', ['LEVEL'], ['QWERQ', 'QQWWW']],
  ['three-of-a-kind', ['AABCA'], ['AAABB', 'AAAAB']],
  ['full-house', ['AABAB'], ['AABAC']],
  ['four-of-a-kind', ['AABAA'], ['AAAAA', 'AAABB']],
  ['five-of-a-kind', ['AAAAA'], ['AAAAB']],
  ['double-letter', ['ABBCD', 'ABCDD'], ['ABCBD']],
  ['triple-letter', ['ABBBC', 'AAAAA'], ['ABBCB']],
  ['bookends', ['ABCDA'], ['ABCAD']],
  ['palindrome', ['ABCBA', 'LEVEL'], ['ABCAB']],
  ['ping-pong', ['ABABA'], ['ABABB', 'AAAAA']],
  ['neighbors', ['ABXKQ', 'QXKBA'], ['AZQDX']],
  ['abc', ['XABCQ', 'XCBAQ'], ['ABDXQ', 'ABAXQ', 'YZAQQ']],
  ['abcd', ['XABCD', 'DCBAX'], ['ABCED']],
  ['straight', ['ABCDE', 'EDCBA', 'VWXYZ'], ['ABCDF', 'YZABC']],
  ['climber', ['ABDGZ'], ['ABDDZ']],
  ['slider', ['ZGDBA'], ['ZGDDA']],
  ['mountain', ['ACEDB'], ['ACEEB', 'EDABC']],
  ['valley', ['EDABC'], ['EDAAB', 'ACEDB']],
  ['even-steps', ['ACEGI', 'YSMGA'], ['ACEGJ', 'AAAAA']],
  ['no-vowels', ['BCDFY'], ['BCDFA']],
  ['lone-vowel', ['BCDFA'], ['BCDAA', 'BCDFY']],
  ['say-it-out-loud', ['BADEF'], ['BAEDF', 'BADEE']],
  ['all-vowels', ['AEIOO'], ['AEIOY']],
  ['full-set', ['UOIEA'], ['AEIOO']],
  ['top-row', ['QWERP'], ['QWERA']],
  ['home-row', ['ASDFL'], ['ASDFZ']],
  ['bottom-row', ['ZXCVM'], ['ZXCVA']],
  ['lefty', ['QAZTB'], ['QAZTN']],
  ['righty', ['YHNPL'], ['YHNPT']],
  ['switch-hands', ['QPALZ', 'PQLAM'], ['QPLAZ']],
  ['key-slide', ['XQWEX', 'XEWQX'], ['QWRXA', 'QAZXP']],
  ['long-slide', ['QWERX', 'XVCXZ'], ['QWEXR']],
  ['key-smash', ['ASDFG', 'GFDSA', 'YUIOP'], ['ASDFH']],
  ['roman', ['MDCLX'], ['MDCLA']],
  ['sheet-music', ['ABCDG'], ['ABCDH']],
  ['mirror', ['MAXIT'], ['MAXIS']],
  ['genome', ['GATTC'], ['GATTU']],
  ['periodic', ['HEHEH', 'CUUFE', 'OGOGO'], ['HEHEQ', 'AHHHH']],
  ['front-half', ['ABMAB'], ['ABNAB']],
  ['back-half', ['NOZNO'], ['NOMNO']],
  ['high-scorer', ['QFFAA'], ['QFBAA']],
  ['triple-word-score', ['QZFBB'], ['QZBBB']],
  ['cheap-tiles', ['LNRST'], ['LNRSD']],
  ['nice', ['ZYPAA'], ['ZYPAB']],
  ['the-answer', ['ZLBAA'], ['ZLBAB']],
  ['prime-time', ['AAAAC'], ['AAAAB']],
];

const NATO = [
  'alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india',
  'juliett', 'kilo', 'lima', 'mike', 'november', 'oscar', 'papa', 'quebec', 'romeo', 'sierra',
  'tango', 'uniform', 'victor', 'whiskey', 'x-ray', 'yankee', 'zulu',
];

describe('badge rules', () => {
  it.each(EXAMPLES)('%s', (id, earns, misses) => {
    for (const roll of earns) expect(ids(roll), `${roll} should earn it`).toContain(id);
    for (const roll of misses) expect(ids(roll), `${roll} should miss it`).not.toContain(id);
  });

  it('has an example for every badge outside the letters group, in catalog order', () => {
    const others = BADGES.filter((info) => info.group !== 'letters').map((info) => info.id);
    expect(others).toEqual(EXAMPLES.map(([id]) => id));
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

describe('catalog', () => {
  it('has unique IDs made from the badge names, and unique emoji', () => {
    for (const info of BADGES) {
      expect(info.id).toBe(info.name.toLowerCase().replaceAll(' ', '-'));
    }
    expect(new Set(BADGES.map((info) => info.id)).size).toBe(BADGES.length);
    expect(new Set(BADGES.map((info) => info.emoji)).size).toBe(BADGES.length);
  });

  it('explains each badge in one sentence', () => {
    for (const { id, rule } of BADGES) expect(rule, id).toMatch(/^[A-Z][^.!?]+\.$/);
  });

  it('gives each badge three to six different lowercase poem words', () => {
    for (const { id, poemWords } of BADGES) {
      expect(poemWords.length, id).toBeGreaterThanOrEqual(3);
      expect(poemWords.length, id).toBeLessThanOrEqual(6);
      expect(new Set(poemWords).size, id).toBe(poemWords.length);
      for (const word of poemWords) expect(word, id).toMatch(/^[a-z]+(-[a-z]+)*$/);
    }
  });

  it('gives each letter badge at least two poem words starting with its letter', () => {
    BADGES.filter((info) => info.group === 'letters').forEach((info, index) => {
      const letter = String.fromCharCode(97 + index);
      expect(info.poemWords[0]).toBe(info.id);
      expect(
        info.poemWords.slice(1).filter((word) => word.startsWith(letter)).length,
        info.id,
      ).toBeGreaterThanOrEqual(2);
    });
  });

  it('keeps blocked terms and excluded words out of names and poem words', () => {
    const blocked = blockedTerms();
    const excluded = new Set(excludedWords());
    const problems = BADGES.filter(({ name, poemWords }) =>
      [...name.toLowerCase().split(/[ -]/), ...poemWords].some(
        (word) => excluded.has(word) || blocked.some((term) => word.includes(term)),
      ),
    );
    expect(problems.map((info) => info.id)).toEqual([]);
  });
});
