import assert from 'node:assert/strict';
import { analyzeRepoShape, queryMergeHotspots } from '../dist/index.js';

const casesArg = process.argv.findIndex((arg) => arg === '--cases');
const cases = casesArg >= 0 ? Number.parseInt(process.argv[casesArg + 1] ?? '250', 10) : 250;
const paths = [
  'src/index.ts',
  'src/routes.ts',
  'src/components/Button.tsx',
  'src/styles.css',
  'src/Button.module.css',
  'test/fixtures/user.json',
  'package-lock.json',
  'docs/guide.md'
];

for (let caseIndex = 0; caseIndex < cases; caseIndex += 1) {
  const commits = [];
  const commitCount = 2 + (caseIndex % 12);
  for (let commitIndex = 0; commitIndex < commitCount; commitIndex += 1) {
    const files = [];
    const width = 1 + ((caseIndex + commitIndex) % 4);
    for (let offset = 0; offset < width; offset += 1) {
      files.push({
        path: paths[(caseIndex + commitIndex + offset) % paths.length],
        additions: (caseIndex + offset) % 30,
        deletions: commitIndex % 7
      });
    }
    commits.push({ hash: `c${caseIndex}_${commitIndex}`, files });
  }
  const report = analyzeRepoShape({ repository: `fuzz-${caseIndex}`, commits }, { pairWindow: 5 });
  assert.equal(report.kind, 'frontier.mergeMetrics.repoShapeReport');
  assert.equal(report.commitCount, commitCount);
  assert.equal(report.metrics.parallelismScore >= 0 && report.metrics.parallelismScore <= 100, true, 'score bounds');
  assert.equal(report.metrics.counterfactualCollisionRate >= 0 && report.metrics.counterfactualCollisionRate <= 1, true, 'collision bounds');
  assert.equal(report.hotspots.length > 0, true, 'hotspots');
  const hotspots = queryMergeHotspots({ repository: `fuzz-${caseIndex}`, commits }, { topHotspots: 5, topEdges: 5 });
  assert.equal(hotspots.kind, 'frontier.mergeMetrics.hotspotQueryReport');
  assert.equal(hotspots.summary.regionCount <= 5, true, 'query hotspot cap');
  assert.equal(hotspots.regions.every((region) => Number.isFinite(region.riskScore)), true, 'finite risk scores');
}
