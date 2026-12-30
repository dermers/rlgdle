import { parentPort, workerData } from 'node:worker_threads';
import { CATALOG } from '../src/game/badges';
import { createContext } from '../src/game/context';
import { createDictionary, type DictionaryData } from '../src/game/dictionary';
import { createGuard } from '../src/game/guard';
import { lettersOf, POWERS } from '../src/game/letters';
import { markEverydayWords, tableCorrections, type EditTables } from './edit-tables';

export interface WorkerTask {
  /** mark: fill the edit tables. count: count rolls per badge. total: add up each roll's EP. */
  phase: 'mark' | 'count' | 'total';
  worker: number;
  workers: number;
  dictionaryData: DictionaryData;
  tables: EditTables;
  /** The next first letter that nobody has taken yet. */
  nextLetter: Int32Array<SharedArrayBuffer>;
  /** EP for each badge in catalog order. Only used by "total". */
  badgeEps: number[];
  /** Total EP for each roll, or BLOCKED. Filled by "total". */
  totals: Int32Array<SharedArrayBuffer>;
}

export interface WorkerResult {
  allowed: number;
  /** Rolls that earn each badge, in catalog order. Filled by "count". */
  counts: number[];
}

export const BLOCKED = -1;

function run(task: WorkerTask): WorkerResult {
  const dictionary = createDictionary(task.dictionaryData);
  const result: WorkerResult = { allowed: 0, counts: CATALOG.map(() => 0) };

  if (task.phase === 'mark') {
    markEverydayWords(task.tables, dictionary, task.worker, task.workers);
    return result;
  }

  const isBlocked = createGuard(task.dictionaryData.blocked);
  const corrections = tableCorrections(task.tables);
  const rollsPerLetter = POWERS[4]!;

  for (;;) {
    const firstLetter = Atomics.add(task.nextLetter, 0, 1);
    if (firstLetter >= 26) return result;

    const end = (firstLetter + 1) * rollsPerLetter;
    for (let code = firstLetter * rollsPerLetter; code < end; code++) {
      const letters = lettersOf(code, 5);
      if (isBlocked(letters)) {
        task.totals[code] = BLOCKED;
        continue;
      }
      result.allowed++;
      const roll = createContext(letters, dictionary, corrections);
      let total = 0;
      for (let i = 0; i < CATALOG.length; i++) {
        if (!CATALOG[i]!.test(roll)) continue;
        result.counts[i]!++;
        total += task.badgeEps[i] ?? 0;
      }
      task.totals[code] = total;
    }
  }
}

parentPort?.postMessage(run(workerData as WorkerTask));
