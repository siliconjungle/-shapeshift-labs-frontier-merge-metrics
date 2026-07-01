import {
  analyzeCorrelatedWork,
  analyzeRepoShape,
  analyzeRepoShapeCorpus,
  classifyPath,
  filterMergeMetricCommitsByTimeRange,
  filterMergeMetricWorkEventsByTimeRange,
  queryCorrelatedWorkHotspots,
  queryMergeHotspots,
  renderCorrelatedWorkMarkdown,
  renderHotspotQueryMarkdown,
  renderRepoShapeMarkdown,
  resolveMergeMetricTimeRange,
  type FrontierMergeMetricCommit,
  type FrontierMergeMetricCorrelatedWorkReport,
  type FrontierMergeMetricCorpusReport,
  type FrontierMergeMetricHotspotQueryOptions,
  type FrontierMergeMetricHotspotQueryReport,
  type FrontierMergeMetricResolvedTimeRange,
  type FrontierMergeMetricReport,
  type FrontierMergeMetricTimeRange,
  type FrontierMergeMetricWorkEvent
} from '../src/index.js';
import {
  analyzeCorrelatedWorkEventsFile,
  analyzeGitRepository,
  collectGitRepoShapeInput,
  queryCorrelatedWorkEventsFileHotspots,
  queryGitRepositoryHotspots,
  readCorrelatedWorkEvents,
  writeMergeMetricReport,
  type FrontierMergeMetricGitAnalyzeOptions
} from '../src/node.js';

const commit: FrontierMergeMetricCommit = {
  hash: 'abc',
  files: [{ path: 'src/routes.ts', additions: 1, deletions: 0 }]
};

const report: FrontierMergeMetricReport = analyzeRepoShape({
  repository: 'types',
  commits: [commit]
});

const corpus: FrontierMergeMetricCorpusReport = analyzeRepoShapeCorpus([report]);
const kinds: readonly string[] = classifyPath('src/styles.css');
const markdown: string = renderRepoShapeMarkdown(corpus);
const options: FrontierMergeMetricGitAnalyzeOptions = { maxCommits: 10, pairWindow: 5 };
const workEvent: FrontierMergeMetricWorkEvent = {
  changedRegions: [{ kind: 'function', file: 'src/parser.ts', symbol: 'parseNode' }],
  completedAt: '2026-06-29T00:00:00.000Z',
  outcome: 'conflict'
};
const correlated: FrontierMergeMetricCorrelatedWorkReport = analyzeCorrelatedWork([workEvent]);
const correlatedMarkdown: string = renderCorrelatedWorkMarkdown(correlated);
const timeRange: FrontierMergeMetricTimeRange = {
  since: '2026-06-01T00:00:00.000Z',
  until: '2026-07-01T00:00:00.000Z',
  basis: 'commit-date'
};
const resolvedRange: FrontierMergeMetricResolvedTimeRange = resolveMergeMetricTimeRange(timeRange);
const queryOptions: FrontierMergeMetricHotspotQueryOptions = {
  timeRange,
  compareTo: { since: '2026-05-01T00:00:00.000Z', until: '2026-06-01T00:00:00.000Z' },
  topHotspots: 10,
  topEdges: 5
};
const repoHotspots: FrontierMergeMetricHotspotQueryReport = queryMergeHotspots({
  repository: 'types',
  commits: [commit]
}, queryOptions);
const workHotspots: FrontierMergeMetricHotspotQueryReport = queryCorrelatedWorkHotspots([workEvent], {
  timeRange: { since: '2026-06-01T00:00:00.000Z', until: '2026-07-01T00:00:00.000Z', basis: 'completed-at' }
});
const hotspotMarkdown: string = renderHotspotQueryMarkdown(workHotspots);
const filteredCommits: readonly FrontierMergeMetricCommit[] = filterMergeMetricCommitsByTimeRange([commit], resolvedRange);
const filteredEvents: readonly FrontierMergeMetricWorkEvent[] = filterMergeMetricWorkEventsByTimeRange([workEvent], {
  since: '2026-06-01T00:00:00.000Z',
  until: '2026-07-01T00:00:00.000Z',
  basis: 'completed-at'
});

if (false) {
  collectGitRepoShapeInput('.', options);
  analyzeGitRepository('.', options);
  queryGitRepositoryHotspots('.', queryOptions);
  readCorrelatedWorkEvents('events.jsonl');
  analyzeCorrelatedWorkEventsFile('events.jsonl', { minTouches: 1 });
  queryCorrelatedWorkEventsFileHotspots('events.jsonl', queryOptions);
  writeMergeMetricReport(report, { jsonPath: 'report.json', markdownPath: 'report.md' });
  writeMergeMetricReport(correlated, { jsonPath: 'correlated.json', markdownPath: 'correlated.md' });
  writeMergeMetricReport(repoHotspots, { jsonPath: 'hotspots.json', markdownPath: 'hotspots.md' });
}

void kinds;
void markdown;
void correlatedMarkdown;
void hotspotMarkdown;
void filteredCommits;
void filteredEvents;
