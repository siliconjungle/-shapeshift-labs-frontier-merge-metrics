import {
  analyzeCorrelatedWork,
  analyzeRepoShape,
  analyzeRepoShapeCorpus,
  classifyPath,
  renderCorrelatedWorkMarkdown,
  renderRepoShapeMarkdown,
  type FrontierMergeMetricCommit,
  type FrontierMergeMetricCorrelatedWorkReport,
  type FrontierMergeMetricCorpusReport,
  type FrontierMergeMetricReport,
  type FrontierMergeMetricWorkEvent
} from '../src/index.js';
import {
  analyzeCorrelatedWorkEventsFile,
  analyzeGitRepository,
  collectGitRepoShapeInput,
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
  outcome: 'conflict'
};
const correlated: FrontierMergeMetricCorrelatedWorkReport = analyzeCorrelatedWork([workEvent]);
const correlatedMarkdown: string = renderCorrelatedWorkMarkdown(correlated);

if (false) {
  collectGitRepoShapeInput('.', options);
  analyzeGitRepository('.', options);
  readCorrelatedWorkEvents('events.jsonl');
  analyzeCorrelatedWorkEventsFile('events.jsonl', { minTouches: 1 });
  writeMergeMetricReport(report, { jsonPath: 'report.json', markdownPath: 'report.md' });
  writeMergeMetricReport(correlated, { jsonPath: 'correlated.json', markdownPath: 'correlated.md' });
}

void kinds;
void markdown;
void correlatedMarkdown;
