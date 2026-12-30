/** Whether a word may be used: no blocked term anywhere in it, and not on the excluded list. */
export function createWordFilter(blocked: readonly string[], excluded: readonly string[]) {
  const unwanted = new Set(excluded);
  return (word: string) => !unwanted.has(word) && !blocked.some((term) => word.includes(term));
}
