import {
  analyzeRepoShape,
  analyzeRepoShapeCorpus,
  classifyPath,
  renderRepoShapeMarkdown,
  type FrontierMergeMetricCommit,
  type FrontierMergeMetricCorpusReport,
  type FrontierMergeMetricReport
} from '../src/index.js';
import {
  analyzeGitRepository,
  collectGitRepoShapeInput,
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

if (false) {
  collectGitRepoShapeInput('.', options);
  analyzeGitRepository('.', options);
  writeMergeMetricReport(report, { jsonPath: 'report.json', markdownPath: 'report.md' });
}

void kinds;
void markdown;
