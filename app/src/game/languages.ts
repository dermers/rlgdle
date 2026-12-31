import { letterNumber, stringKey } from './letters';

/** Languages whose words are found in a roll. English has its own dictionary. */
export const LANGUAGES = ['es', 'fr', 'pt', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];

/** Words grouped by the languages they belong to: { 'es': …, 'es fr': … }. Each value is packed. */
export type LanguageData = Readonly<Record<string, string>>;

/**
 * Packs a sorted group. Each word is one digit, how many letters it shares with the word before,
 * followed by the rest of its letters. The digit also marks where the next word starts.
 */
function pack(words: readonly string[]): string {
  let packed = '';
  let previous = '';
  for (const word of words) {
    let shared = 0;
    while (shared < previous.length && previous[shared] === word[shared]) shared++;
    packed += shared + word.slice(shared);
    previous = word;
  }
  return packed;
}

/** Takes lowercase words of a to z, at most six letters long. */
export function packLanguages(lists: Readonly<Record<Language, readonly string[]>>): LanguageData {
  // A word's mask has one bit for each language that lists it, so shared words ship once.
  const masks = new Map<string, number>();
  LANGUAGES.forEach((language, bit) => {
    for (const word of lists[language]) masks.set(word, (masks.get(word) ?? 0) | (1 << bit));
  });

  const groups = Array.from({ length: 1 << LANGUAGES.length }, (): string[] => []);
  for (const word of [...masks.keys()].sort()) groups[masks.get(word)!]!.push(word);

  const data: Record<string, string> = {};
  groups.forEach((words, mask) => {
    if (words.length === 0) return;
    const key = LANGUAGES.filter((_, bit) => mask & (1 << bit)).join(' ');
    data[key] = pack(words);
  });
  return data;
}

export interface LanguageWords {
  has(language: Language, code: number, length: number): boolean;
}

/** Calls `visit` with the string key of each packed word, without building the words. */
function unpack(packed: string, visit: (key: number) => void): void {
  // codes[n] is the code of the first n letters of the word being read.
  const codes = [0];
  let length = 0;
  for (let i = 0; i < packed.length; i++) {
    const character = packed[i]!;
    if (character >= '0' && character <= '9') {
      if (i > 0) visit(stringKey(codes[length]!, length));
      length = Number(character);
    } else {
      codes[length + 1] = codes[length]! * 26 + letterNumber(character.toUpperCase());
      length++;
    }
  }
  if (length > 0) visit(stringKey(codes[length]!, length));
}

export function createLanguageWords(data: LanguageData): LanguageWords {
  const keys: Record<Language, Set<number>> = {
    es: new Set(),
    fr: new Set(),
    pt: new Set(),
    de: new Set(),
  };
  for (const [group, packed] of Object.entries(data)) {
    const sets = group.split(' ').map((language) => keys[language as Language]);
    unpack(packed, (key) => {
      for (const set of sets) set.add(key);
    });
  }
  return { has: (language, code, length) => keys[language].has(stringKey(code, length)) };
}
