import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import {
  analyzeCorrelatedWork,
  analyzeRepoShape,
  analyzeRepoShapeCorpus,
  queryCorrelatedWorkHotspots,
  queryMergeHotspots,
  renderCorrelatedWorkMarkdown,
  renderHotspotQueryMarkdown,
  renderRepoShapeMarkdown,
  resolveMergeMetricTimeRange,
  type FrontierMergeMetricCommit,
  type FrontierMergeMetricCorrelatedWorkOptions,
  type FrontierMergeMetricCorrelatedWorkReport,
  type FrontierMergeMetricCorpusReport,
  type FrontierMergeMetricFileSnapshot,
  type FrontierMergeMetricInput,
  type FrontierMergeMetricOptions,
  type FrontierMergeMetricHotspotQueryOptions,
  type FrontierMergeMetricHotspotQueryReport,
  type FrontierMergeMetricTimeRange,
  type FrontierMergeMetricWorkEvent,
  type FrontierMergeMetricResolutionEvent,
  type FrontierMergeMetricReport
} from './index.js';

export interface FrontierMergeMetricGitCollectOptions extends FrontierMergeMetricOptions {
  readonly maxCommits?: number;
  readonly maxFileSnapshots?: number;
  readonly maxFileBytes?: number;
  readonly maxMergeResolutionEvents?: number;
  readonly paths?: readonly string[];
  readonly since?: string;
  readonly until?: string;
  readonly timeRange?: FrontierMergeMetricTimeRange;
}

export interface FrontierMergeMetricGitAnalyzeOptions extends FrontierMergeMetricGitCollectOptions {
  readonly repository?: string;
}

export interface FrontierMergeMetricWriteOptions {
  readonly jsonPath?: string;
  readonly markdownPath?: string;
}

export type FrontierMergeMetricWritableReport =
  | FrontierMergeMetricReport
  | FrontierMergeMetricCorpusReport
  | FrontierMergeMetricCorrelatedWorkReport
  | FrontierMergeMetricHotspotQueryReport;

const defaultMaxCommits = 200;
const defaultMaxFileSnapshots = 2_000;
const defaultMaxFileBytes = 256_000;
const defaultMaxMergeResolutionEvents = 100;

export function collectGitRepoShapeInput(
  repoPath: string,
  options: FrontierMergeMetricGitCollectOptions = {}
): FrontierMergeMetricInput {
  const cwd = resolve(repoPath);
  const head = git(cwd, ['rev-parse', 'HEAD']).trim();
  const repository = repositoryName(cwd);
  const commits = collectGitCommits(cwd, options);
  const files = collectGitFileSnapshots(cwd, options);
  const resolutionEvents = collectGitMergeResolutionEvents(cwd, commits, options);
  return { repository, head, commits, files, resolutionEvents };
}

export function analyzeGitRepository(
  repoPath: string,
  options: FrontierMergeMetricGitAnalyzeOptions = {}
): FrontierMergeMetricReport {
  const input = collectGitRepoShapeInput(repoPath, options);
  return analyzeRepoShape({
    ...input,
    repository: options.repository ?? input.repository
  }, options);
}

export function analyzeGitRepositoryCorpus(
  repoPaths: readonly string[],
  options: FrontierMergeMetricGitAnalyzeOptions = {}
): FrontierMergeMetricCorpusReport {
  const reports = repoPaths.map((repoPath) => analyzeGitRepository(repoPath, options));
  return analyzeRepoShapeCorpus(reports, options.generatedAt);
}

export function writeMergeMetricReport(
  report: FrontierMergeMetricWritableReport,
  options: FrontierMergeMetricWriteOptions
): void {
  if (options.jsonPath) writeText(options.jsonPath, `${JSON.stringify(report, null, 2)}\n`);
  if (options.markdownPath) writeText(options.markdownPath, `${renderMergeMetricMarkdown(report)}\n`);
}

export function readCorrelatedWorkEvents(path: string): FrontierMergeMetricWorkEvent[] {
  const text = readFileSync(resolve(path), 'utf8');
  if (!text.trim()) return [];
  if (path.endsWith('.jsonl') || path.endsWith('.ndjson')) {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line) as FrontierMergeMetricWorkEvent);
  }
  const parsed = JSON.parse(text) as unknown;
  if (Array.isArray(parsed)) return parsed as FrontierMergeMetricWorkEvent[];
  if (isObjectWithEvents(parsed)) return parsed.events as FrontierMergeMetricWorkEvent[];
  throw new Error(`Expected ${path} to contain an event array, JSONL records, or an object with an events array`);
}

export function analyzeCorrelatedWorkEventsFile(
  path: string,
  options: FrontierMergeMetricCorrelatedWorkOptions = {}
): FrontierMergeMetricCorrelatedWorkReport {
  return analyzeCorrelatedWork(readCorrelatedWorkEvents(path), options);
}

export function queryGitRepositoryHotspots(
  repoPath: string,
  options: FrontierMergeMetricGitAnalyzeOptions & FrontierMergeMetricHotspotQueryOptions = {}
): FrontierMergeMetricHotspotQueryReport {
  const input = collectGitRepoShapeInput(repoPath, {
    ...options,
    since: undefined,
    until: undefined,
    timeRange: collectionRangeForHotspotQuery(options)
  });
  return queryMergeHotspots({
    ...input,
    repository: options.repository ?? input.repository
  }, {
    ...options,
    timeRange: options.timeRange ?? rangeFromGitCollectOptions(options)
  });
}

export function queryCorrelatedWorkEventsFileHotspots(
  path: string,
  options: FrontierMergeMetricHotspotQueryOptions = {}
): FrontierMergeMetricHotspotQueryReport {
  return queryCorrelatedWorkHotspots(readCorrelatedWorkEvents(path), options);
}

function renderMergeMetricMarkdown(report: FrontierMergeMetricWritableReport): string {
  if (report.kind === 'frontier.mergeMetrics.correlatedWorkReport') return renderCorrelatedWorkMarkdown(report);
  if (report.kind === 'frontier.mergeMetrics.hotspotQueryReport') return renderHotspotQueryMarkdown(report);
  return renderRepoShapeMarkdown(report);
}

function isObjectWithEvents(value: unknown): value is { readonly events: readonly unknown[] } {
  return typeof value === 'object' && value !== null && Array.isArray((value as { events?: unknown }).events);
}

function collectGitCommits(
  cwd: string,
  options: FrontierMergeMetricGitCollectOptions
): FrontierMergeMetricCommit[] {
  const args = [
    'log',
    `--max-count=${positiveInteger(options.maxCommits, defaultMaxCommits)}`,
    '--date=iso-strict',
    '--format=\u001e%H\u001f%P\u001f%aI\u001f%cI\u001f%s',
    '--numstat',
    '--no-renames'
  ];
  const timeRange = rangeFromGitCollectOptions(options);
  if (timeRange.since) args.push(`--since=${timeRange.since}`);
  if (timeRange.until) args.push(`--until=${timeRange.until}`);
  if (options.paths?.length) args.push('--', ...options.paths);
  const output = git(cwd, args);
  const commits: FrontierMergeMetricCommit[] = [];
  let current: MutableCommit | null = null;
  for (const rawLine of output.split('\n')) {
    const line = rawLine.trimEnd();
    if (!line) continue;
    if (line.startsWith('\u001e')) {
      if (current) commits.push(freezeCommit(current));
      const [hash = '', parentsText = '', authorDate = '', commitDate = '', subject = ''] = line.slice(1).split('\u001f');
      current = { hash, parents: parentsText ? parentsText.split(/\s+/).filter(Boolean) : [], authorDate, commitDate, subject, files: [] };
      continue;
    }
    if (!current) continue;
    const [addedText, deletedText, path] = line.split('\t');
    if (!path) continue;
    current.files.push({
      path: normalizeNumstatPath(path),
      additions: parseNumstatCount(addedText),
      deletions: parseNumstatCount(deletedText)
    });
  }
  if (current) commits.push(freezeCommit(current));
  return commits;
}

function rangeFromGitCollectOptions(options: FrontierMergeMetricGitCollectOptions): FrontierMergeMetricTimeRange {
  const resolved = resolveMergeMetricTimeRange({
    ...(options.timeRange ?? {}),
    ...(options.since ? { since: options.since } : {}),
    ...(options.until ? { until: options.until } : {}),
    basis: options.timeRange?.basis ?? 'commit-date'
  }, {
    generatedAt: options.generatedAt,
    defaultBasis: 'commit-date'
  });
  return {
    since: resolved.since,
    until: resolved.until,
    label: resolved.label,
    basis: resolved.basis
  };
}

function collectionRangeForHotspotQuery(
  options: FrontierMergeMetricGitAnalyzeOptions & FrontierMergeMetricHotspotQueryOptions
): FrontierMergeMetricTimeRange {
  const current = resolveMergeMetricTimeRange(options.timeRange ?? rangeFromGitCollectOptions(options), {
    generatedAt: options.generatedAt,
    defaultBasis: options.timeBasis ?? 'commit-date'
  });
  const compare = options.compareTo
    ? resolveMergeMetricTimeRange(options.compareTo, {
        generatedAt: options.generatedAt,
        defaultBasis: options.compareTo.basis ?? options.timeBasis ?? 'commit-date'
      })
    : undefined;
  return {
    since: minIso([current.since, compare?.since]),
    until: maxIso([current.until, compare?.until]),
    basis: 'commit-date',
    label: compare ? `collection ${current.label} + ${compare.label}` : current.label
  };
}

function minIso(values: readonly (string | undefined)[]): string | undefined {
  const times = values.filter(Boolean).map((value) => Date.parse(value!)).filter(Number.isFinite);
  return times.length ? new Date(Math.min(...times)).toISOString() : undefined;
}

function maxIso(values: readonly (string | undefined)[]): string | undefined {
  const times = values.filter(Boolean).map((value) => Date.parse(value!)).filter(Number.isFinite);
  return times.length ? new Date(Math.max(...times)).toISOString() : undefined;
}

function collectGitFileSnapshots(
  cwd: string,
  options: FrontierMergeMetricGitCollectOptions
): FrontierMergeMetricFileSnapshot[] {
  const maxFiles = positiveInteger(options.maxFileSnapshots, defaultMaxFileSnapshots);
  const maxBytes = positiveInteger(options.maxFileBytes, defaultMaxFileBytes);
  const output = git(cwd, ['ls-files', '-z']);
  const files: FrontierMergeMetricFileSnapshot[] = [];
  for (const path of output.split('\0').filter(Boolean)) {
    if (files.length >= maxFiles) break;
    const filePath = resolve(cwd, path);
    try {
      const stat = statSync(filePath);
      if (!stat.isFile() || stat.size > maxBytes) {
        files.push({ path, bytes: stat.size });
        continue;
      }
      const text = readFileSync(filePath, 'utf8');
      files.push({ path, bytes: stat.size, lines: countLines(text) });
    } catch {
      // Git indexes can race with file reads in active workspaces; skip unstable paths.
    }
  }
  return files;
}

function collectGitMergeResolutionEvents(
  cwd: string,
  commits: readonly FrontierMergeMetricCommit[],
  options: FrontierMergeMetricGitCollectOptions
): FrontierMergeMetricResolutionEvent[] {
  const maxEvents = positiveInteger(options.maxMergeResolutionEvents, defaultMaxMergeResolutionEvents);
  const events: FrontierMergeMetricResolutionEvent[] = [];
  for (const commit of commits) {
    if (events.length >= maxEvents) break;
    const parents = commit.parents?.filter(Boolean) ?? [];
    if (parents.length < 2) continue;
    const parentDiffs = parents.map((parent) => changedPathsBetween(cwd, parent, commit.hash, options.paths));
    if (parentDiffs.some((paths) => paths.size === 0)) continue;
    const paths = [...parentDiffs[0] ?? []].filter((path) => parentDiffs.every((set) => set.has(path))).sort();
    if (!paths.length) continue;
    events.push({
      id: `git-merge-parent-intersection:${commit.hash}`,
      kind: 'git-merge-parent-intersection',
      commitHash: commit.hash,
      parents,
      authorDate: commit.authorDate,
      subject: commit.subject,
      paths,
      evidence: 'Merge result differs from every parent on these paths; this is an observed integration signal, not proof of a text conflict.'
    });
  }
  return events;
}

function changedPathsBetween(
  cwd: string,
  left: string,
  right: string,
  paths: readonly string[] | undefined
): Set<string> {
  const args = ['diff', '--name-only', '--diff-filter=ACDMRTUXB', left, right];
  if (paths?.length) args.push('--', ...paths);
  try {
    return new Set(git(cwd, args).split('\n').map(normalizeNumstatPath).filter(Boolean));
  } catch {
    return new Set();
  }
}

function repositoryName(cwd: string): string {
  try {
    const remote = git(cwd, ['remote', 'get-url', 'origin']).trim();
    if (remote) return remote.replace(/\.git$/, '');
  } catch {
    // Fall back to directory name.
  }
  return basename(cwd);
}

function git(cwd: string, args: readonly string[]): string {
  return execFileSync('git', [...args], {
    cwd,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe']
  });
}

interface MutableCommit {
  hash: string;
  parents: string[];
  authorDate: string;
  commitDate: string;
  subject: string;
  files: { path: string; additions: number; deletions: number }[];
}

function freezeCommit(commit: MutableCommit): FrontierMergeMetricCommit {
  return {
    hash: commit.hash,
    parents: commit.parents,
    authorDate: commit.authorDate,
    commitDate: commit.commitDate,
    subject: commit.subject,
    files: commit.files
  };
}

function normalizeNumstatPath(path: string): string {
  return path.replaceAll('\\', '/').replace(/^\.\//, '');
}

function parseNumstatCount(value: string | undefined): number {
  if (!value || value === '-') return 0;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function countLines(text: string): number {
  if (!text) return 0;
  return text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
}

function positiveInteger(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : fallback;
}

function writeText(path: string, text: string): void {
  mkdirSync(dirname(resolve(path)), { recursive: true });
  writeFileSync(path, text);
}
