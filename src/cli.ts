#!/usr/bin/env node
import {
  analyzeCorrelatedWorkEventsFile,
  analyzeGitRepository,
  analyzeGitRepositoryCorpus,
  queryCorrelatedWorkEventsFileHotspots,
  queryGitRepositoryHotspots,
  writeMergeMetricReport
} from './node.js';
import type { FrontierMergeMetricTimeBasis } from './index.js';

interface CliOptions {
  repos: string[];
  events?: string;
  out?: string;
  report?: string;
  help?: boolean;
  queryHotspots?: boolean;
  maxCommits?: number;
  maxFileBytes?: number;
  maxFileSnapshots?: number;
  maxMergeResolutionEvents?: number;
  pairWindow?: number;
  topFiles?: number;
  topRegions?: number;
  topPairs?: number;
  topHotspots?: number;
  topEdges?: number;
  minTouches?: number;
  minTasks?: number;
  minRiskScore?: number;
  since?: string;
  until?: string;
  lastDays?: number;
  compareSince?: string;
  compareUntil?: string;
  compareLastDays?: number;
  timeBasis?: FrontierMergeMetricTimeBasis;
  timeRange?: {
    since?: string;
    until?: string;
    lastDays?: number;
    basis?: FrontierMergeMetricTimeBasis;
  };
  compareTo?: {
    since?: string;
    until?: string;
    lastDays?: number;
    basis?: FrontierMergeMetricTimeBasis;
  };
  paths?: string[];
}

const options = parseArgs(process.argv.slice(2));

if (options.help) {
  printHelp();
  process.exit(0);
}

const repos = options.repos.length ? options.repos : [process.cwd()];
const queryOptions = normalizeQueryOptions(options);
const result = options.queryHotspots
  ? options.events
    ? queryCorrelatedWorkEventsFileHotspots(options.events, queryOptions)
    : repos.length === 1
      ? queryGitRepositoryHotspots(repos[0]!, queryOptions)
      : fail('Hotspot query mode supports one repository at a time; run corpus repo-shape reports separately.')
  : options.events
    ? analyzeCorrelatedWorkEventsFile(options.events, queryOptions)
    : repos.length === 1
      ? analyzeGitRepository(repos[0]!, queryOptions)
      : analyzeGitRepositoryCorpus(repos, queryOptions);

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
      : result.kind === 'frontier.mergeMetrics.hotspotQueryReport'
        ? `queried ${result.summary.regionCount} hotspot regions`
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
    else if (arg === '--query-hotspots') options.queryHotspots = true;
    else if (arg === '--max-commits') options.maxCommits = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--max-file-snapshots') options.maxFileSnapshots = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--max-file-bytes') options.maxFileBytes = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--max-merge-resolution-events') options.maxMergeResolutionEvents = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--pair-window') options.pairWindow = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-files') options.topFiles = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-regions') options.topRegions = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-pairs') options.topPairs = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-hotspots') options.topHotspots = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--top-edges') options.topEdges = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--min-touches') options.minTouches = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--min-tasks') options.minTasks = parsePositiveInt(requiredValue(args, ++index, arg), arg);
    else if (arg === '--min-risk-score') options.minRiskScore = parsePositiveNumber(requiredValue(args, ++index, arg), arg);
    else if (arg === '--since') options.since = requiredValue(args, ++index, arg);
    else if (arg === '--until') options.until = requiredValue(args, ++index, arg);
    else if (arg === '--last-days') options.lastDays = parsePositiveNumber(requiredValue(args, ++index, arg), arg);
    else if (arg === '--compare-since') options.compareSince = requiredValue(args, ++index, arg);
    else if (arg === '--compare-until') options.compareUntil = requiredValue(args, ++index, arg);
    else if (arg === '--compare-last-days') options.compareLastDays = parsePositiveNumber(requiredValue(args, ++index, arg), arg);
    else if (arg === '--time-basis') options.timeBasis = parseTimeBasis(requiredValue(args, ++index, arg));
    else if (arg === '--path') options.paths = [...(options.paths ?? []), requiredValue(args, ++index, arg)];
    else if (arg.startsWith('--repo=')) options.repos.push(arg.slice('--repo='.length));
    else if (arg.startsWith('--events=')) options.events = arg.slice('--events='.length);
    else if (arg.startsWith('--out=')) options.out = arg.slice('--out='.length);
    else if (arg.startsWith('--report=')) options.report = arg.slice('--report='.length);
    else if (arg.startsWith('--since=')) options.since = arg.slice('--since='.length);
    else if (arg.startsWith('--until=')) options.until = arg.slice('--until='.length);
    else if (arg.startsWith('--last-days=')) options.lastDays = parsePositiveNumber(arg.slice('--last-days='.length), '--last-days');
    else if (arg.startsWith('--compare-since=')) options.compareSince = arg.slice('--compare-since='.length);
    else if (arg.startsWith('--compare-until=')) options.compareUntil = arg.slice('--compare-until='.length);
    else if (arg.startsWith('--compare-last-days=')) options.compareLastDays = parsePositiveNumber(arg.slice('--compare-last-days='.length), '--compare-last-days');
    else if (arg.startsWith('--time-basis=')) options.timeBasis = parseTimeBasis(arg.slice('--time-basis='.length));
    else if (arg.startsWith('--top-hotspots=')) options.topHotspots = parsePositiveInt(arg.slice('--top-hotspots='.length), '--top-hotspots');
    else if (arg.startsWith('--top-edges=')) options.topEdges = parsePositiveInt(arg.slice('--top-edges='.length), '--top-edges');
    else if (arg.startsWith('--min-risk-score=')) options.minRiskScore = parsePositiveNumber(arg.slice('--min-risk-score='.length), '--min-risk-score');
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
  if (!/^[1-9]\d*$/.test(value)) throw new Error(`${option} requires a positive integer`);
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) throw new Error(`${option} requires a positive integer`);
  return parsed;
}

function parsePositiveNumber(value: string, option: string): number {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed <= 0) throw new Error(`${option} requires a positive number`);
  return parsed;
}

function parseTimeBasis(value: string): FrontierMergeMetricTimeBasis {
  if (
    value === 'author-date' ||
    value === 'commit-date' ||
    value === 'started-at' ||
    value === 'completed-at' ||
    value === 'event-time' ||
    value === 'observed-at' ||
    value === 'integration-at'
  ) {
    return value;
  }
  throw new Error(`unsupported --time-basis ${value}`);
}

function normalizeQueryOptions(options: CliOptions): CliOptions {
  if (options.lastDays !== undefined && (options.since || options.until)) {
    throw new Error('--last-days cannot be combined with --since or --until');
  }
  if (options.compareLastDays !== undefined && (options.compareSince || options.compareUntil)) {
    throw new Error('--compare-last-days cannot be combined with --compare-since or --compare-until');
  }
  return {
    ...options,
    timeRange: {
      ...(options.since ? { since: options.since } : {}),
      ...(options.until ? { until: options.until } : {}),
      ...(options.lastDays ? { lastDays: options.lastDays } : {}),
      ...(options.timeBasis ? { basis: options.timeBasis } : {})
    },
    compareTo: options.compareSince || options.compareUntil || options.compareLastDays
      ? {
          ...(options.compareSince ? { since: options.compareSince } : {}),
          ...(options.compareUntil ? { until: options.compareUntil } : {}),
          ...(options.compareLastDays ? { lastDays: options.compareLastDays } : {}),
          ...(options.timeBasis ? { basis: options.timeBasis } : {})
        }
      : undefined
  } as CliOptions;
}

function fail(message: string): never {
  throw new Error(message);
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
  --query-hotspots     Return the advanced hotspot query report instead of the base report.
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
  --top-hotspots <n>   Hotspot query region rows to keep. Default: 50.
  --top-edges <n>      Hotspot query edge rows to keep. Default: 50.
  --min-touches <n>    Minimum region touches for correlated work reports. Default: 2.
  --min-tasks <n>      Minimum task count for correlated work reports. Default: 2.
  --min-risk-score <n> Minimum advanced hotspot risk score.
  --since <date>       Current window lower bound. For Git collection this maps to git log --since.
  --until <date>       Current window upper bound. For Git collection this maps to git log --until.
  --last-days <n>      Current rolling window in days, ending at report generation time.
  --compare-since <date>
                       Compare window lower bound for --query-hotspots.
  --compare-until <date>
                       Compare window upper bound for --query-hotspots.
  --compare-last-days <n>
                       Compare rolling window in days for --query-hotspots.
  --time-basis <basis> Time basis: commit-date, author-date, completed-at, started-at, event-time.
  --path <pathspec>    Restrict git log collection to pathspec. Repeatable.
  --help               Show this help.
`);
}
