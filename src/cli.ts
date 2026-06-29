#!/usr/bin/env node
import {
  analyzeCorrelatedWorkEventsFile,
  analyzeGitRepository,
  analyzeGitRepositoryCorpus,
  writeMergeMetricReport
} from './node.js';

interface CliOptions {
  repos: string[];
  events?: string;
  out?: string;
  report?: string;
  help?: boolean;
  maxCommits?: number;
  maxFileBytes?: number;
  maxFileSnapshots?: number;
  maxMergeResolutionEvents?: number;
  pairWindow?: number;
  topFiles?: number;
  topRegions?: number;
  topPairs?: number;
  minTouches?: number;
  minTasks?: number;
  paths?: string[];
}

const options = parseArgs(process.argv.slice(2));

if (options.help) {
  printHelp();
  process.exit(0);
}

const repos = options.repos.length ? options.repos : [process.cwd()];
const result = options.events
  ? analyzeCorrelatedWorkEventsFile(options.events, options)
  : repos.length === 1
    ? analyzeGitRepository(repos[0]!, options)
    : analyzeGitRepositoryCorpus(repos, options);

writeMergeMetricReport(result, {
  jsonPath: options.out,
  markdownPath: options.report
});

if (!options.out && !options.report) {
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
} else {
  const summary = result.kind === 'frontier.mergeMetrics.corpusReport'
    ? `analyzed ${result.summary.repositoryCount} repositories`
    : result.kind === 'frontier.mergeMetrics.correlatedWorkReport'
      ? `analyzed ${result.summary.eventCount} work events`
      : `analyzed ${result.repository}`;
  process.stderr.write(`frontier-merge-metrics: ${summary}\n`);
}

function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = { repos: [] };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index]!;
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--repo') options.repos.push(requiredValue(args, ++index, arg));
    else if (arg === '--events') options.events = requiredValue(args, ++index, arg);
    else if (arg === '--out') options.out = requiredValue(args, ++index, arg);
    else if (arg === '--report') options.report = requiredValue(args, ++index, arg);
    else if (arg === '--max-commits') options.maxCommits = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--max-file-snapshots') options.maxFileSnapshots = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--max-file-bytes') options.maxFileBytes = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--max-merge-resolution-events') options.maxMergeResolutionEvents = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--pair-window') options.pairWindow = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-files') options.topFiles = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-regions') options.topRegions = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-pairs') options.topPairs = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--min-touches') options.minTouches = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--min-tasks') options.minTasks = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--path') options.paths = [...(options.paths ?? []), requiredValue(args, ++index, arg)];
    else if (arg.startsWith('--repo=')) options.repos.push(arg.slice('--repo='.length));
    else if (arg.startsWith('--events=')) options.events = arg.slice('--events='.length);
    else if (arg.startsWith('--out=')) options.out = arg.slice('--out='.length);
    else if (arg.startsWith('--report=')) options.report = arg.slice('--report='.length);
    else throw new Error(`Unknown option: ${arg}`);
  }
  return options;
}

function requiredValue(args: readonly string[], index: number, option: string): string {
  const value = args[index];
  if (!value) throw new Error(`${option} requires a value`);
  return value;
}

function parsePositiveInt(value: string, option: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) throw new Error(`${option} requires a positive integer`);
  return parsed;
}

function printHelp(): void {
  process.stdout.write(`frontier-merge-metrics analyze git repository shape and conflict risk

Usage:
  frontier-merge-metrics [--repo <path>] [--repo <path>] [options]
  frontier-merge-metrics --events <events.jsonl> [options]

Options:
  --repo <path>        Git repository to analyze. Repeat for a corpus.
  --events <path>      JSON or JSONL semantic work events to analyze.
  --out <path>         Write JSON report.
  --report <path>      Write Markdown report.
  --max-commits <n>    Commit sample size. Default: 200.
  --max-file-snapshots <n>
                       Tracked file snapshot cap per repository. Default: 2000.
  --max-file-bytes <n> Tracked file read cap for line counts. Default: 256000.
  --max-merge-resolution-events <n>
                       Merge-commit resolution signal cap. Default: 100.
  --pair-window <n>    Nearby commit window for counterfactual pair checks. Default: 20.
  --top-files <n>      Hot file rows to keep. Default: 20.
  --top-regions <n>    Correlated work region rows to keep. Default: 30.
  --top-pairs <n>      Correlated work pair rows to keep. Default: 30.
  --min-touches <n>    Minimum region touches for correlated work reports. Default: 2.
  --min-tasks <n>      Minimum task count for correlated work reports. Default: 2.
  --path <pathspec>    Restrict git log collection to pathspec. Repeatable.
  --help               Show this help.
`);
}
