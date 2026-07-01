import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  analyzeCorrelatedWorkEventsFile,
  analyzeGitRepository,
  analyzeGitRepositoryCorpus,
  queryCorrelatedWorkEventsFileHotspots,
  queryGitRepositoryHotspots,
  readCorrelatedWorkEvents,
  writeMergeMetricReport
} from '../dist/node.js';
import {
  analyzeCorrelatedWork,
  analyzeRepoShape,
  classifyPath,
  queryCorrelatedWorkHotspots,
  queryMergeHotspots,
  renderCorrelatedWorkMarkdown,
  renderHotspotQueryMarkdown,
  renderRepoShapeMarkdown
} from '../dist/index.js';

const tempRoot = mkdtempSync(join(tmpdir(), 'frontier-merge-metrics-'));

try {
	  const repo = join(tempRoot, 'repo');
	  mkdirSync(repo);
	  git(repo, ['init', '-b', 'main']);
	  git(repo, ['config', 'user.email', 'frontier@example.com']);
	  git(repo, ['config', 'user.name', 'Frontier Test']);

  write(repo, 'src/routes.ts', 'export const routes = ["/"];\n');
  write(repo, 'src/features/a.ts', 'export const a = 1;\n');
  write(repo, 'src/styles.css', 'body { color: black; }\n');
  git(repo, ['add', '.']);
  git(repo, ['commit', '-m', 'initial']);

  write(repo, 'src/routes.ts', 'export const routes = ["/", "/alpha"];\n');
  write(repo, 'src/features/a.ts', 'export const a = 2;\n');
  git(repo, ['add', '.']);
  git(repo, ['commit', '-m', 'alpha route']);

  write(repo, 'src/routes.ts', 'export const routes = ["/", "/alpha", "/beta"];\n');
  write(repo, 'src/styles.css', 'body { color: black; }\n.button { color: red; }\n');
  git(repo, ['add', '.']);
  git(repo, ['commit', '-m', 'beta route and css']);

  write(repo, 'package-lock.json', '{"lockfileVersion":3}\n');
  write(repo, 'test/fixtures/user.json', '{"name":"Ada"}\n');
  git(repo, ['add', '.']);
  git(repo, ['commit', '-m', 'fixtures and lock']);

	  write(repo, 'src/routes.ts', 'export const routes = ["/", "/alpha", "/beta", "/gamma"];\n');
	  write(repo, 'test/fixtures/user.json', '{"name":"Grace"}\n');
	  git(repo, ['add', '.']);
	  git(repo, ['commit', '-m', 'gamma route fixture']);

	  git(repo, ['checkout', '-b', 'worker-a']);
	  write(repo, 'src/routes.ts', 'export const routes = ["/", "/alpha", "/beta", "/gamma", "/worker-a"];\n');
	  git(repo, ['add', '.']);
	  git(repo, ['commit', '-m', 'worker a route']);

	  git(repo, ['checkout', 'main']);
	  write(repo, 'src/routes.ts', 'export const routes = ["/", "/alpha", "/beta", "/gamma", "/main"];\n');
	  git(repo, ['add', '.']);
	  git(repo, ['commit', '-m', 'main route']);

	  const merge = spawnSync('git', ['merge', 'worker-a'], { cwd: repo, encoding: 'utf8' });
	  assert.notEqual(merge.status, 0, 'fixture merge should create a conflict');
	  write(repo, 'src/routes.ts', 'export const routes = ["/", "/alpha", "/beta", "/gamma", "/main", "/worker-a"];\n');
	  git(repo, ['add', '.']);
	  git(repo, ['commit', '-m', 'merge worker a route']);

	  const report = analyzeGitRepository(repo, { maxCommits: 20, pairWindow: 4 });
	  assert.equal(report.kind, 'frontier.mergeMetrics.repoShapeReport');
	  assert.equal(report.commitCount, 7);
	  assert.equal(report.hotspots[0]?.path, 'src/routes.ts');
	  assert.equal(report.hotspots[0]?.riskTags.includes('central'), true, 'central route file hotspot');
	  assert.equal(report.metrics.counterfactualCollisionRate > 0, true, 'counterfactual collisions');
	  assert.equal(report.metrics.centralCollisionRate > 0, true, 'central collisions');
	  assert.equal(report.metrics.mergeResolutionEventRate > 0, true, 'observed merge-resolution signal');
	  assert.equal(report.resolutionEvents[0]?.paths.includes('src/routes.ts'), true, 'resolved route merge path');
	  assert.equal(report.metrics.globalCssShare > 0, true, 'global css share');
  assert.equal(report.metrics.generatedChurnShare > 0, true, 'generated/lock churn share');
  assert.equal(report.metrics.fixtureChurnShare > 0, true, 'fixture churn share');
  assert.equal(report.interventions.some((item) => item.id === 'generate-central-indexes'), true, 'central index intervention');
  assert.equal(report.interventions.some((item) => item.id === 'scope-style-surfaces'), true, 'style scope intervention');

  assert.deepEqual(classifyPath('src/Button.module.css'), ['scoped-css', 'style']);
  assert.equal(classifyPath('src/styles.css').includes('global-css'), true);
  assert.equal(classifyPath('src/routes.ts').includes('central'), true);
  assert.equal(classifyPath('package-lock.json').includes('generated'), true);

	  const pureReport = analyzeRepoShape({
	    repository: 'pure',
	    commits: [
	      { hash: 'a', files: [{ path: 'src/index.ts', additions: 1, deletions: 0 }] },
	      { hash: 'b', files: [{ path: 'src/index.ts', additions: 1, deletions: 0 }] }
	    ],
	    resolutionEvents: [
	      {
	        id: 'manual-1',
	        kind: 'manual',
	        paths: ['src/index.ts'],
	        evidence: 'test event'
	      }
	    ]
	  }, { pairWindow: 2, generatedAt: '2026-06-29T00:00:00.000Z' });
	  assert.equal(pureReport.conflictPairs.length, 1, 'pure same-file collision');
	  assert.equal(pureReport.evidence.conflictPairCount, 1, 'untruncated conflict pair count');
	  assert.equal(pureReport.evidence.resolutionEventCount, 1, 'pure resolution event count');

  const hotspotQuery = queryMergeHotspots({
    repository: 'query',
    head: 'query-head',
    commits: [
      {
        hash: 'old-a',
        authorDate: '2026-06-05T00:00:00.000Z',
        commitDate: '2026-06-05T00:00:00.000Z',
        files: [{ path: 'src/legacy.ts', additions: 2, deletions: 0 }]
      },
      {
        hash: 'new-a',
        authorDate: '2026-06-20T00:00:00.000Z',
        commitDate: '2026-06-20T00:00:00.000Z',
        files: [{ path: 'src/routes.ts', additions: 3, deletions: 1 }]
      },
      {
        hash: 'new-b',
        authorDate: '2026-06-21T00:00:00.000Z',
        commitDate: '2026-06-21T00:00:00.000Z',
        files: [{ path: 'src/routes.ts', additions: 1, deletions: 0 }]
      }
    ]
  }, {
    generatedAt: '2026-07-01T00:00:00.000Z',
    timeRange: { since: '2026-06-15T00:00:00.000Z', until: '2026-07-01T00:00:00.000Z' },
    compareTo: { since: '2026-06-01T00:00:00.000Z', until: '2026-06-15T00:00:00.000Z' },
    includeInactive: true,
    topHotspots: 10
  });
  assert.equal(hotspotQuery.kind, 'frontier.mergeMetrics.hotspotQueryReport');
  assert.equal(hotspotQuery.source, 'git');
  assert.equal(hotspotQuery.summary.currentEventCount, 2);
  assert.equal(hotspotQuery.summary.previousEventCount, 1);
  assert.equal(hotspotQuery.regions.find((region) => region.key === 'file:src/routes.ts')?.trend.direction, 'new');
  assert.equal(hotspotQuery.regions.find((region) => region.key === 'file:src/legacy.ts')?.trend.direction, 'inactive');
  assert.equal(hotspotQuery.feedback.risingHotspotKeys.includes('file:src/routes.ts'), true, 'rising git hotspot feedback');
  assert.match(renderHotspotQueryMarkdown(hotspotQuery), /Merge Hotspot Query/);

  const corpus = analyzeGitRepositoryCorpus([repo, repo], { maxCommits: 10, pairWindow: 3 });
  assert.equal(corpus.kind, 'frontier.mergeMetrics.corpusReport');
  assert.equal(corpus.summary.repositoryCount, 2);
  assert.equal(corpus.summary.topInterventions.length > 0, true, 'corpus interventions');

  const jsonPath = join(tempRoot, 'report.json');
  const markdownPath = join(tempRoot, 'report.md');
  writeMergeMetricReport(report, { jsonPath, markdownPath });
  assert.equal(existsSync(jsonPath), true, 'json report written');
  assert.equal(existsSync(markdownPath), true, 'markdown report written');
  assert.match(readFileSync(markdownPath, 'utf8'), /Merge Metrics:/);
  assert.match(renderRepoShapeMarkdown(corpus), /Corpus Report/);

  const workEvents = [
    {
      id: 'parser-a',
      runId: 'run-1',
      taskId: 'task-parser-a',
      agentId: 'agent-a',
      lane: 'parser',
      completedAt: '2026-06-20T00:00:00.000Z',
      changedPaths: ['src/parser.ts', 'test/fixtures/parser/recovery.json'],
      changedRegions: [
        { kind: 'function', file: 'src/parser.ts', symbol: 'parseNode' },
        { kind: 'fixture-family', file: 'test/fixtures/parser/recovery.json', symbol: 'parser-recovery' }
      ],
      outcome: 'conflict'
    },
    {
      id: 'parser-b',
      runId: 'run-1',
      taskId: 'task-parser-b',
      agentId: 'agent-b',
      lane: 'parser',
      completedAt: '2026-06-21T00:00:00.000Z',
      changedPaths: ['src/parser.ts'],
      changedRegions: [{ kind: 'function', file: 'src/parser.ts', symbol: 'parseNode' }],
      outcome: 'stale'
    },
    {
      id: 'parser-c',
      runId: 'run-2',
      taskId: 'task-parser-c',
      agentId: 'agent-c',
      lane: 'parser',
      completedAt: '2026-06-22T00:00:00.000Z',
      changedPaths: ['src/parser.ts'],
      changedRegions: [{ kind: 'function', file: 'src/parser.ts', symbol: 'parseNode' }],
      outcome: 'gate-failed'
    },
    {
      id: 'style-a',
      runId: 'run-2',
      taskId: 'task-style-a',
      agentId: 'agent-d',
      lane: 'ui',
      completedAt: '2026-06-23T00:00:00.000Z',
      changedPaths: ['src/styles.css'],
      changedRegions: [{ kind: 'css-selector', file: 'src/styles.css', selector: '.toolbar' }],
      outcome: 'gate-failed'
    },
    {
      id: 'style-b',
      runId: 'run-2',
      taskId: 'task-style-b',
      agentId: 'agent-e',
      lane: 'ui',
      completedAt: '2026-06-24T00:00:00.000Z',
      changedPaths: ['src/styles.css'],
      changedRegions: [{ kind: 'css-selector', file: 'src/styles.css', selector: '.toolbar' }],
      outcome: 'applied'
    }
  ];
  const correlated = analyzeCorrelatedWork(workEvents, { generatedAt: '2026-06-29T00:00:00.000Z' });
  assert.equal(correlated.kind, 'frontier.mergeMetrics.correlatedWorkReport');
  assert.equal(correlated.summary.eventCount, workEvents.length);
  assert.equal(correlated.summary.agentCount, 5);
  assert.equal(correlated.regions.some((region) => region.label === 'src/parser.ts#parseNode'), true, 'parser semantic region');
  assert.equal(correlated.suggestions.some((suggestion) => suggestion.action === 'lease'), true, 'lease suggestion');
  assert.equal(correlated.suggestions.some((suggestion) => suggestion.action === 'gate'), true, 'gate suggestion');
  assert.equal(correlated.feedback.avoidConcurrentRegionKeys.length > 0, true, 'coordinator avoid-concurrent feedback');
  assert.match(renderCorrelatedWorkMarkdown(correlated), /Correlated Work Report/);

  const correlatedHotspots = queryCorrelatedWorkHotspots(workEvents, {
    generatedAt: '2026-07-01T00:00:00.000Z',
    timeRange: { since: '2026-06-20T00:00:00.000Z', until: '2026-07-01T00:00:00.000Z' },
    compareTo: { since: '2026-06-01T00:00:00.000Z', until: '2026-06-20T00:00:00.000Z' },
    topHotspots: 10,
    topEdges: 10
  });
  assert.equal(correlatedHotspots.kind, 'frontier.mergeMetrics.hotspotQueryReport');
  assert.equal(correlatedHotspots.source, 'semantic-work');
  assert.equal(correlatedHotspots.feedback.avoidConcurrentRegionKeys.length > 0, true, 'semantic hotspot avoid feedback');
  assert.equal(correlatedHotspots.feedback.gateCandidateRegionKeys.length > 0, true, 'semantic hotspot gate feedback');
  assert.match(renderHotspotQueryMarkdown(correlatedHotspots), /Hot Regions/);

  const eventsPath = join(tempRoot, 'events.jsonl');
  writeFileSync(eventsPath, workEvents.map((event) => JSON.stringify(event)).join('\n'));
  assert.equal(readCorrelatedWorkEvents(eventsPath).length, workEvents.length, 'jsonl event reader');
  const fileReport = analyzeCorrelatedWorkEventsFile(eventsPath, { minTouches: 1 });
  assert.equal(fileReport.kind, 'frontier.mergeMetrics.correlatedWorkReport', 'file correlated work report');
  const fileHotspotReport = queryCorrelatedWorkEventsFileHotspots(eventsPath, {
    timeRange: { since: '2026-06-20T00:00:00.000Z', until: '2026-07-01T00:00:00.000Z' }
  });
  assert.equal(fileHotspotReport.kind, 'frontier.mergeMetrics.hotspotQueryReport', 'file hotspot query report');
  const correlatedMarkdownPath = join(tempRoot, 'correlated.md');
  writeMergeMetricReport(fileReport, { markdownPath: correlatedMarkdownPath });
  assert.match(readFileSync(correlatedMarkdownPath, 'utf8'), /Hot Regions/);

  const cli = spawnSync(process.execPath, [
    join(process.cwd(), 'dist/cli.js'),
    '--repo',
    repo,
	    '--max-commits',
	    '10',
	    '--max-file-snapshots',
	    '25',
	    '--max-merge-resolution-events',
	    '5',
	    '--pair-window',
    '3',
    '--out',
    join(tempRoot, 'cli.json'),
    '--report',
    join(tempRoot, 'cli.md')
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(cli.status, 0, cli.stderr || cli.stdout);
	  const cliReport = JSON.parse(readFileSync(join(tempRoot, 'cli.json'), 'utf8'));
	  assert.equal(cliReport.kind, 'frontier.mergeMetrics.repoShapeReport', 'cli json report');

  const eventsCli = spawnSync(process.execPath, [
    join(process.cwd(), 'dist/cli.js'),
    '--events',
    eventsPath,
    '--out',
    join(tempRoot, 'events-cli.json'),
    '--report',
    join(tempRoot, 'events-cli.md')
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(eventsCli.status, 0, eventsCli.stderr || eventsCli.stdout);
  const eventsCliReport = JSON.parse(readFileSync(join(tempRoot, 'events-cli.json'), 'utf8'));
  assert.equal(eventsCliReport.kind, 'frontier.mergeMetrics.correlatedWorkReport', 'events cli json report');
  assert.match(readFileSync(join(tempRoot, 'events-cli.md'), 'utf8'), /Correlated Work Report/);

  const eventsHotspotCli = spawnSync(process.execPath, [
    join(process.cwd(), 'dist/cli.js'),
    '--events',
    eventsPath,
    '--query-hotspots',
    '--since',
    '2026-06-20T00:00:00.000Z',
    '--until',
    '2026-07-01T00:00:00.000Z',
    '--top-hotspots',
    '5',
    '--out',
    join(tempRoot, 'events-hotspot-cli.json'),
    '--report',
    join(tempRoot, 'events-hotspot-cli.md')
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(eventsHotspotCli.status, 0, eventsHotspotCli.stderr || eventsHotspotCli.stdout);
  const eventsHotspotCliReport = JSON.parse(readFileSync(join(tempRoot, 'events-hotspot-cli.json'), 'utf8'));
  assert.equal(eventsHotspotCliReport.kind, 'frontier.mergeMetrics.hotspotQueryReport', 'events hotspot cli json report');
  assert.match(readFileSync(join(tempRoot, 'events-hotspot-cli.md'), 'utf8'), /Merge Hotspot Query/);

  const badIntegerCli = spawnSync(process.execPath, [
    join(process.cwd(), 'dist/cli.js'),
    '--events',
    eventsPath,
    '--top-regions',
    '1.5'
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.notEqual(badIntegerCli.status, 0, 'decimal integer flag rejected');

  const dateRepo = join(tempRoot, 'date-repo');
  mkdirSync(dateRepo);
  git(dateRepo, ['init', '-b', 'main']);
  git(dateRepo, ['config', 'user.email', 'frontier@example.com']);
  git(dateRepo, ['config', 'user.name', 'Frontier Test']);
  write(dateRepo, 'src/legacy.ts', 'export const legacy = 1;\n');
  git(dateRepo, ['add', '.']);
  git(dateRepo, ['commit', '-m', 'old legacy'], gitDateEnv('2026-06-05T00:00:00.000Z'));
  write(dateRepo, 'src/routes.ts', 'export const routes = ["/current"];\n');
  git(dateRepo, ['add', '.']);
  git(dateRepo, ['commit', '-m', 'current routes'], gitDateEnv('2026-06-20T00:00:00.000Z'));
  write(dateRepo, 'src/after.ts', 'export const after = true;\n');
  git(dateRepo, ['add', '.']);
  git(dateRepo, ['commit', '-m', 'after window'], gitDateEnv('2026-07-05T00:00:00.000Z'));

  const dateReport = analyzeGitRepository(dateRepo, {
    since: '2026-06-15T00:00:00.000Z',
    until: '2026-07-01T00:00:00.000Z',
    maxCommits: 20
  });
  assert.equal(dateReport.commitCount, 1, 'git since/until commit window');
  assert.equal(dateReport.hotspots[0]?.path, 'src/routes.ts', 'git time window path');
  assert.equal(dateReport.hotspots.some((hotspot) => hotspot.path === 'src/after.ts'), false, 'after-window commit excluded');

  const dateHotspots = queryGitRepositoryHotspots(dateRepo, {
    timeRange: { since: '2026-06-15T00:00:00.000Z', until: '2026-07-01T00:00:00.000Z' },
    compareTo: { since: '2026-06-01T00:00:00.000Z', until: '2026-06-15T00:00:00.000Z' },
    includeInactive: true,
    maxCommits: 20
  });
  assert.equal(dateHotspots.summary.currentEventCount, 1, 'query current git window');
  assert.equal(dateHotspots.summary.previousEventCount, 1, 'query previous git window');
  assert.equal(dateHotspots.regions.find((region) => region.key === 'file:src/routes.ts')?.trend.direction, 'new', 'git query current trend');
  assert.equal(dateHotspots.regions.find((region) => region.key === 'file:src/legacy.ts')?.trend.direction, 'inactive', 'git query inactive trend');

  const gitHotspotCli = spawnSync(process.execPath, [
    join(process.cwd(), 'dist/cli.js'),
    '--repo',
    dateRepo,
    '--query-hotspots',
    '--since=2026-06-15T00:00:00.000Z',
    '--until=2026-07-01T00:00:00.000Z',
    '--compare-since=2026-06-01T00:00:00.000Z',
    '--compare-until=2026-06-15T00:00:00.000Z',
    '--out',
    join(tempRoot, 'git-hotspot-cli.json')
  ], { cwd: process.cwd(), encoding: 'utf8' });
  assert.equal(gitHotspotCli.status, 0, gitHotspotCli.stderr || gitHotspotCli.stdout);
  const gitHotspotCliReport = JSON.parse(readFileSync(join(tempRoot, 'git-hotspot-cli.json'), 'utf8'));
  assert.equal(gitHotspotCliReport.kind, 'frontier.mergeMetrics.hotspotQueryReport', 'git hotspot cli json report');

	  const consumer = join(tempRoot, 'consumer');
	  const scope = join(consumer, 'node_modules', '@shapeshift-labs');
	  mkdirSync(scope, { recursive: true });
	  symlinkSync(process.cwd(), join(scope, 'frontier-merge-metrics'), 'dir');
	  const exportCheck = spawnSync(process.execPath, [
	    '--input-type=module',
	    '-e',
	    [
	      "import { analyzeRepoShape } from '@shapeshift-labs/frontier-merge-metrics';",
	      "import { analyzeGitRepository } from '@shapeshift-labs/frontier-merge-metrics/node';",
	      "const report = analyzeRepoShape({ repository: 'consumer', commits: [{ hash: 'a', files: [{ path: 'src/index.ts' }] }] });",
	      "if (report.kind !== 'frontier.mergeMetrics.repoShapeReport') process.exit(2);",
	      "void analyzeGitRepository;"
	    ].join('\n')
	  ], { cwd: consumer, encoding: 'utf8' });
	  assert.equal(exportCheck.status, 0, exportCheck.stderr || exportCheck.stdout);
	} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

function write(repo, path, text) {
  mkdirSync(join(repo, path.split('/').slice(0, -1).join('/')), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function git(repo, args, env = {}) {
  execFileSync('git', args, { cwd: repo, env: { ...process.env, ...env }, stdio: 'ignore' });
}

function gitDateEnv(iso) {
  return {
    GIT_AUTHOR_DATE: iso,
    GIT_COMMITTER_DATE: iso
  };
}
