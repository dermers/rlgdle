/**
 * Scores every allowed roll and writes the exact odds, ranking and word lists the site ships.
 *
 *   npm run data              rewrite src/generated
 *   npm run data -- --check   fail if src/generated is out of date
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';
import { CATALOG } from '../src/game/badges';
import { ROLL_COUNT } from '../src/game/letters';
import { buildRanking } from '../src/game/ranking';
import { badgeEp } from '../src/game/score';
import { readDictionaryData } from './dictionary-data';
import { createEditTables } from './edit-tables';
import { BLOCKED, type WorkerResult, type WorkerTask } from './odds-worker';

const MOST_WORKERS = 12;
const workers = Math.max(1, Math.min(MOST_WORKERS, availableParallelism() - 2));
const outputFolder = join(import.meta.dirname, '..', 'src', 'generated');

const dictionaryData = readDictionaryData();
const tables = createEditTables();
const totals = new Int32Array(new SharedArrayBuffer(ROLL_COUNT * Int32Array.BYTES_PER_ELEMENT));

/** Runs one phase on every worker and adds up their results. */
async function runPhase(phase: WorkerTask['phase'], badgeEps: number[] = []): Promise<WorkerResult> {
  const nextLetter = new Int32Array(new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT));
  const results = await Promise.all(
    Array.from({ length: workers }, (_, worker) => {
      const task: WorkerTask = {
        phase, worker, workers, dictionaryData, tables, nextLetter, badgeEps, totals,
      };
      return new Promise<WorkerResult>((resolve, reject) => {
        const thread = new Worker(new URL('./odds-worker.ts', import.meta.url), {
          workerData: task,
        });
        thread.once('message', resolve);
        thread.once('error', reject);
        thread.once('exit', (code) => reject(new Error(`A worker stopped early (${code})`)));
      });
    }),
  );
  return {
    allowed: results.reduce((sum, result) => sum + result.allowed, 0),
    counts: CATALOG.map((_, i) => results.reduce((sum, result) => sum + result.counts[i]!, 0)),
  };
}

const started = performance.now();
await runPhase('mark');
const { allowed, counts } = await runPhase('count');
const badgeEps = counts.map((count) => badgeEp(count, allowed));
await runPhase('total', badgeEps);

const files = {
  'dictionary.json': dictionaryData,
  'odds.json': {
    allowed,
    counts: Object.fromEntries(CATALOG.map(({ id }, i) => [id, counts[i]])),
  },
  'ranking.json': buildRanking(totals.filter((total) => total !== BLOCKED)),
};
console.log(
  `Scored ${allowed.toLocaleString('en')} rolls in ${((performance.now() - started) / 1000).toFixed(1)}s`,
);

const outdated = Object.entries(files).filter(([name, content]) => {
  const path = join(outputFolder, name);
  const text = `${JSON.stringify(content)}\n`;
  if (existsSync(path) && readFileSync(path, 'utf8') === text) return false;
  if (!process.argv.includes('--check')) {
    mkdirSync(outputFolder, { recursive: true });
    writeFileSync(path, text);
  }
  return true;
});

const names = outdated.map(([name]) => name).join(', ');
if (process.argv.includes('--check')) {
  if (outdated.length > 0) {
    console.error(`Out of date: ${names}. Run "npm run data" and commit the result.`);
    process.exit(1);
  }
  console.log('src/generated is up to date');
} else {
  console.log(outdated.length > 0 ? `Updated ${names}` : 'Nothing changed');
}
