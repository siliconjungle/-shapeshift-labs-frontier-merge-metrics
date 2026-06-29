import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { performance } from 'node:perf_hooks';
import { analyzeRepoShape } from '../dist/index.js';

const outIndex = process.argv.findIndex((arg) => arg === '--out');
const out = outIndex >= 0 ? process.argv[outIndex + 1] : null;

const commits = [];
for (let index = 0; index < 1_000; index += 1) {
  commits.push({
    hash: `bench-${index}`,
    files: [
      { path: `src/features/${index % 40}/component.tsx`, additions: 5, deletions: 2 },
      { path: index % 5 === 0 ? 'src/routes.ts' : `src/features/${index % 40}/state.ts`, additions: 2, deletions: 1 },
      { path: index % 11 === 0 ? 'src/styles.css' : `test/fixtures/${index % 20}.json`, additions: 1, deletions: 0 }
    ]
  });
}

const started = performance.now();
const report = analyzeRepoShape({ repository: 'bench', commits }, { pairWindow: 20 });
const durationMs = Number((performance.now() - started).toFixed(2));
const result = {
  kind: 'frontier.mergeMetrics.packageBench',
  version: 1,
  commits: commits.length,
  durationMs,
  parallelismScore: report.metrics.parallelismScore,
  conflictPairs: report.conflictPairs.length,
  hotspotCount: report.hotspots.length
};

if (out) {
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
} else {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
