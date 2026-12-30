/**
 * Whether a word may be used: not on the excluded list, and no blocked term anywhere in it
 * unless it is on the short list of ordinary words.
 */
export function createWordFilter(
  blocked: readonly string[],
  excluded: readonly string[],
  ordinary: readonly string[],
) {
  const unwanted = new Set(excluded);
  const innocent = new Set(ordinary);
  return (word: string) =>
    !unwanted.has(word) && (innocent.has(word) || !blocked.some((term) => word.includes(term)));
}
