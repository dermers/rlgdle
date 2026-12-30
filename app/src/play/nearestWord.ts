import type { RollRecord } from './types';

export interface NearestWord {
  /** For the result: "Two slips from PICKS." */
  screen: string;
  /** For the share text, or undefined when the tiles already say it. */
  share: string | undefined;
}

/** How close the roll came to a word. */
export function nearestWord(_record: RollRecord): NearestWord {
  return { screen: 'Pure alphabet soup.', share: 'Pure alphabet soup' };
}
