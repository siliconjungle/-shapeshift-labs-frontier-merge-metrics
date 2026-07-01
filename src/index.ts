export type FrontierMergeMetricPathKind =
  | 'source'
  | 'test'
  | 'style'
  | 'global-css'
  | 'scoped-css'
  | 'html'
  | 'config'
  | 'central'
  | 'generated'
  | 'fixture'
  | 'lockfile'
  | 'docs'
  | 'other';

export interface FrontierMergeMetricFileChange {
  readonly path: string;
  readonly additions?: number;
  readonly deletions?: number;
  readonly status?: string;
}

export interface FrontierMergeMetricCommit {
  readonly hash: string;
  readonly parents?: readonly string[];
  readonly authorDate?: string;
  readonly commitDate?: string;
  readonly subject?: string;
  readonly files: readonly FrontierMergeMetricFileChange[];
}

export interface FrontierMergeMetricFileSnapshot {
  readonly path: string;
  readonly bytes?: number;
  readonly lines?: number;
}

export interface FrontierMergeMetricResolutionEvent {
  readonly id: string;
  readonly kind: 'git-merge-parent-intersection' | 'platform-pr-conflict' | 'manual';
  readonly commitHash?: string;
  readonly parents?: readonly string[];
  readonly authorDate?: string;
  readonly subject?: string;
  readonly pullRequest?: {
    readonly provider: string;
    readonly number?: number;
    readonly url?: string;
  };
  readonly paths: readonly string[];
  readonly evidence?: string;
}

export interface FrontierMergeMetricInput {
  readonly repository?: string;
  readonly head?: string;
  readonly commits: readonly FrontierMergeMetricCommit[];
  readonly files?: readonly FrontierMergeMetricFileSnapshot[];
  readonly resolutionEvents?: readonly FrontierMergeMetricResolutionEvent[];
}

export interface FrontierMergeMetricOptions {
  readonly pairWindow?: number;
  readonly topFiles?: number;
  readonly topDirectories?: number;
  readonly topCochanges?: number;
  readonly generatedAt?: string;
}

export interface FrontierMergeMetricHotspot {
  readonly path: string;
  readonly touches: number;
  readonly commits: number;
  readonly additions: number;
  readonly deletions: number;
  readonly kinds: readonly FrontierMergeMetricPathKind[];
  readonly riskTags: readonly string[];
}

export interface FrontierMergeMetricDirectoryHotspot {
  readonly directory: string;
  readonly touches: number;
  readonly share: number;
}

export interface FrontierMergeMetricCochangeEdge {
  readonly left: string;
  readonly right: string;
  readonly commits: number;
  readonly score: number;
}

export interface FrontierMergeMetricConflictPair {
  readonly leftCommit: string;
  readonly rightCommit: string;
  readonly sharedPaths: readonly string[];
  readonly centralPaths: readonly string[];
  readonly generatedPaths: readonly string[];
  readonly globalStylePaths: readonly string[];
  readonly fixturePaths: readonly string[];
  readonly riskScore: number;
}

export interface FrontierMergeMetricScores {
  readonly hotspotConcentration: number;
  readonly hotspotTopShare: number;
  readonly directoryConcentration: number;
  readonly counterfactualCollisionRate: number;
  readonly centralCollisionRate: number;
  readonly mergeResolutionEventRate: number;
  readonly mergeResolutionPathShare: number;
  readonly mergeResolutionCentralShare: number;
  readonly generatedChurnShare: number;
  readonly globalCssShare: number;
  readonly fixtureChurnShare: number;
  readonly ownershipDispersion: number;
  readonly parallelismScore: number;
}

export interface FrontierMergeMetricIntervention {
  readonly id: string;
  readonly title: string;
  readonly reason: string;
  readonly expectedEffect: string;
  readonly severity: 'low' | 'medium' | 'high';
}

export type FrontierMergeMetricWorkRegionKind =
  | 'file'
  | 'symbol'
  | 'export'
  | 'function'
  | 'class'
  | 'method'
  | 'type'
  | 'interface'
  | 'css-selector'
  | 'css-custom-property'
  | 'html-element'
  | 'route'
  | 'fixture-family'
  | 'test'
  | 'package'
  | 'public-api'
  | 'semantic-region'
  | 'other';

export type FrontierMergeMetricWorkOutcome =
  | 'applied'
  | 'auto-merged'
  | 'clean-apply'
  | 'stale'
  | 'conflict'
  | 'gate-failed'
  | 'human-needed'
  | 'rejected'
  | 'rerun'
  | 'no-change'
  | 'research-complete'
  | 'unknown';

export interface FrontierMergeMetricWorkRegion {
  readonly key?: string;
  readonly kind: FrontierMergeMetricWorkRegionKind;
  readonly file?: string;
  readonly path?: string;
  readonly symbol?: string;
  readonly exportName?: string;
  readonly selector?: string;
  readonly packageName?: string;
  readonly language?: string;
  readonly leaseKey?: string;
  readonly metadata?: Record<string, unknown>;
}

export interface FrontierMergeMetricWorkEvent {
  readonly kind?: 'frontier.mergeMetrics.correlatedWorkEvent';
  readonly version?: 1;
  readonly id?: string;
  readonly runId?: string;
  readonly taskId?: string;
  readonly jobId?: string;
  readonly agentId?: string;
  readonly lane?: string;
  readonly baseRef?: string;
  readonly headRef?: string;
  readonly startedAt?: string | number;
  readonly completedAt?: string | number;
  readonly changedPaths?: readonly string[];
  readonly changedRegions?: readonly FrontierMergeMetricWorkRegion[];
  readonly outcome?: FrontierMergeMetricWorkOutcome;
  readonly evidenceRefs?: readonly string[];
  readonly metadata?: Record<string, unknown>;
}

export interface FrontierMergeMetricCorrelatedWorkOptions {
  readonly generatedAt?: string;
  readonly minTouches?: number;
  readonly minTasks?: number;
  readonly topRegions?: number;
  readonly topPairs?: number;
}

export interface FrontierMergeMetricCorrelatedRegion {
  readonly key: string;
  readonly kind: FrontierMergeMetricWorkRegionKind;
  readonly file?: string;
  readonly symbol?: string;
  readonly label: string;
  readonly touches: number;
  readonly taskCount: number;
  readonly agentCount: number;
  readonly runCount: number;
  readonly lanes: readonly string[];
  readonly paths: readonly string[];
  readonly outcomeCounts: Record<FrontierMergeMetricWorkOutcome, number>;
  readonly pressureScore: number;
  readonly failureRate: number;
  readonly conflictRate: number;
  readonly staleRate: number;
  readonly gateFailureRate: number;
  readonly humanNeededRate: number;
}

export interface FrontierMergeMetricCorrelatedPair {
  readonly leftKey: string;
  readonly rightKey: string;
  readonly leftLabel: string;
  readonly rightLabel: string;
  readonly taskCount: number;
  readonly runCount: number;
  readonly touches: number;
  readonly outcomeCounts: Record<FrontierMergeMetricWorkOutcome, number>;
  readonly pressureScore: number;
}

export interface FrontierMergeMetricWorkSuggestion {
  readonly id: string;
  readonly title: string;
  readonly reason: string;
  readonly action: 'route' | 'lease' | 'split-task' | 'refactor' | 'gate' | 'observe';
  readonly severity: 'low' | 'medium' | 'high';
  readonly regionKeys: readonly string[];
  readonly taskHint?: string;
  readonly leaseKeys?: readonly string[];
}

export interface FrontierMergeMetricCorrelatedWorkReport {
  readonly kind: 'frontier.mergeMetrics.correlatedWorkReport';
  readonly version: 1;
  readonly generatedAt: string;
  readonly events: readonly FrontierMergeMetricWorkEvent[];
  readonly regions: readonly FrontierMergeMetricCorrelatedRegion[];
  readonly pairs: readonly FrontierMergeMetricCorrelatedPair[];
  readonly suggestions: readonly FrontierMergeMetricWorkSuggestion[];
  readonly feedback: {
    readonly avoidConcurrentRegionKeys: readonly string[];
    readonly preferredLeaseKeys: readonly string[];
    readonly splitTaskRegionKeys: readonly string[];
    readonly refactorCandidateRegionKeys: readonly string[];
  };
  readonly summary: {
    readonly eventCount: number;
    readonly runCount: number;
    readonly taskCount: number;
    readonly agentCount: number;
    readonly regionTouchCount: number;
    readonly correlatedRegionCount: number;
    readonly correlatedPairCount: number;
    readonly suggestionCount: number;
    readonly highSeveritySuggestionCount: number;
    readonly outcomeCounts: Record<FrontierMergeMetricWorkOutcome, number>;
  };
}

export type FrontierMergeMetricTimeBasis =
  | 'author-date'
  | 'commit-date'
  | 'started-at'
  | 'completed-at'
  | 'event-time'
  | 'observed-at'
  | 'integration-at';

export type FrontierMergeMetricTimeInput = string | number | Date;

export interface FrontierMergeMetricTimeRange {
  readonly since?: FrontierMergeMetricTimeInput;
  readonly until?: FrontierMergeMetricTimeInput;
  readonly lastMs?: number;
  readonly lastDays?: number;
  readonly label?: string;
  readonly basis?: FrontierMergeMetricTimeBasis;
}

export interface FrontierMergeMetricResolvedTimeRange {
  readonly since?: string;
  readonly until?: string;
  readonly label: string;
  readonly basis: FrontierMergeMetricTimeBasis;
}

export type FrontierMergeMetricHotspotSource = 'git' | 'semantic-work';

export type FrontierMergeMetricTrendDirection =
  | 'new'
  | 'spiking'
  | 'heating'
  | 'stable'
  | 'cooling'
  | 'inactive';

export interface FrontierMergeMetricHotspotQueryOptions
  extends FrontierMergeMetricOptions,
    FrontierMergeMetricCorrelatedWorkOptions {
  readonly timeRange?: FrontierMergeMetricTimeRange;
  readonly compareTo?: FrontierMergeMetricTimeRange;
  readonly timeBasis?: FrontierMergeMetricTimeBasis;
  readonly topHotspots?: number;
  readonly topEdges?: number;
  readonly includeInactive?: boolean;
  readonly minRiskScore?: number;
  readonly pathPrefix?: string | readonly string[];
  readonly kinds?: readonly FrontierMergeMetricPathKind[];
  readonly regionKind?: FrontierMergeMetricWorkRegionKind | readonly FrontierMergeMetricWorkRegionKind[];
}

export interface FrontierMergeMetricHotspotQueryMetrics {
  readonly touches: number;
  readonly commits: number;
  readonly tasks: number;
  readonly agents: number;
  readonly runs: number;
  readonly additions: number;
  readonly deletions: number;
  readonly failures: number;
  readonly conflictRate: number;
  readonly staleRate: number;
  readonly gateFailureRate: number;
  readonly humanNeededRate: number;
  readonly failureRate: number;
  readonly resolutionTouches: number;
  readonly cochangeDegree: number;
  readonly pressureScore: number;
}

export interface FrontierMergeMetricHotspotTrend {
  readonly direction: FrontierMergeMetricTrendDirection;
  readonly deltaTouches: number;
  readonly ratio: number;
}

export interface FrontierMergeMetricHotspotQueryRegion {
  readonly key: string;
  readonly source: FrontierMergeMetricHotspotSource;
  readonly label: string;
  readonly kind: 'file' | FrontierMergeMetricWorkRegionKind;
  readonly file?: string;
  readonly path?: string;
  readonly symbol?: string;
  readonly kinds: readonly FrontierMergeMetricPathKind[];
  readonly riskTags: readonly string[];
  readonly current: FrontierMergeMetricHotspotQueryMetrics;
  readonly previous?: FrontierMergeMetricHotspotQueryMetrics;
  readonly trend: FrontierMergeMetricHotspotTrend;
  readonly riskScore: number;
  readonly reasons: readonly string[];
}

export interface FrontierMergeMetricHotspotQueryEdge {
  readonly leftKey: string;
  readonly rightKey: string;
  readonly leftLabel: string;
  readonly rightLabel: string;
  readonly source: FrontierMergeMetricHotspotSource;
  readonly currentTouches: number;
  readonly previousTouches: number;
  readonly trend: FrontierMergeMetricHotspotTrend;
  readonly riskScore: number;
}

export interface FrontierMergeMetricHotspotQueryReport {
  readonly kind: 'frontier.mergeMetrics.hotspotQueryReport';
  readonly version: 1;
  readonly generatedAt: string;
  readonly source: FrontierMergeMetricHotspotSource;
  readonly repository?: string;
  readonly head?: string;
  readonly timeRange: FrontierMergeMetricResolvedTimeRange;
  readonly compareTo?: FrontierMergeMetricResolvedTimeRange;
  readonly regions: readonly FrontierMergeMetricHotspotQueryRegion[];
  readonly edges: readonly FrontierMergeMetricHotspotQueryEdge[];
  readonly suggestions: readonly FrontierMergeMetricWorkSuggestion[];
  readonly feedback: {
    readonly avoidConcurrentRegionKeys: readonly string[];
    readonly preferredLeaseKeys: readonly string[];
    readonly splitTaskRegionKeys: readonly string[];
    readonly refactorCandidateRegionKeys: readonly string[];
    readonly gateCandidateRegionKeys: readonly string[];
    readonly risingHotspotKeys: readonly string[];
  };
  readonly summary: {
    readonly currentEventCount: number;
    readonly previousEventCount: number;
    readonly regionCount: number;
    readonly edgeCount: number;
    readonly risingRegionCount: number;
    readonly highRiskRegionCount: number;
  };
}

export interface FrontierMergeMetricReport {
  readonly kind: 'frontier.mergeMetrics.repoShapeReport';
  readonly version: 1;
  readonly repository: string;
  readonly head?: string;
  readonly generatedAt: string;
  readonly commitCount: number;
  readonly changedFileCount: number;
  readonly totalFileTouches: number;
  readonly metrics: FrontierMergeMetricScores;
  readonly hotspots: readonly FrontierMergeMetricHotspot[];
  readonly directories: readonly FrontierMergeMetricDirectoryHotspot[];
  readonly cochangeEdges: readonly FrontierMergeMetricCochangeEdge[];
  readonly conflictPairs: readonly FrontierMergeMetricConflictPair[];
  readonly resolutionEvents: readonly FrontierMergeMetricResolutionEvent[];
  readonly interventions: readonly FrontierMergeMetricIntervention[];
  readonly evidence: {
    readonly pairWindow: number;
    readonly pairCount: number;
    readonly conflictPairCount: number;
    readonly displayedConflictPairCount: number;
    readonly resolutionEventCount: number;
    readonly resolutionPathCount: number;
    readonly fileSnapshotCount: number;
    readonly classifierVersion: 1;
  };
}

export interface FrontierMergeMetricCorpusReport {
  readonly kind: 'frontier.mergeMetrics.corpusReport';
  readonly version: 1;
  readonly generatedAt: string;
  readonly repositories: readonly FrontierMergeMetricReport[];
  readonly summary: {
    readonly repositoryCount: number;
    readonly medianParallelismScore: number;
    readonly medianCollisionRate: number;
    readonly medianHotspotTopShare: number;
    readonly medianCentralCollisionRate: number;
    readonly medianMergeResolutionEventRate: number;
    readonly topInterventions: readonly { readonly id: string; readonly count: number }[];
  };
}

export function analyzeRepoShape(
  input: FrontierMergeMetricInput,
  options: FrontierMergeMetricOptions = {}
): FrontierMergeMetricReport {
  const commits = input.commits.filter((commit) => commit.files.length > 0);
  const pairWindow = positiveInteger(options.pairWindow, 20);
  const fileStats = collectFileStats(commits);
  const totalFileTouches = sum([...fileStats.values()].map((stat) => stat.touches));
  const hotspots = [...fileStats.entries()]
    .map(([path, stat]) => createHotspot(path, stat))
    .sort((left, right) => right.touches - left.touches || left.path.localeCompare(right.path))
    .slice(0, positiveInteger(options.topFiles, 20));
  const directories = createDirectoryHotspots(fileStats, positiveInteger(options.topDirectories, 12), totalFileTouches);
  const cochangeEdges = createCochangeEdges(commits, positiveInteger(options.topCochanges, 20));
  const allConflictPairs = createConflictPairs(commits, pairWindow);
  const conflictPairs = allConflictPairs.slice(0, 200);
  const pairCount = countCommitPairs(commits.length, pairWindow);
  const resolutionEvents = normalizeResolutionEvents(input.resolutionEvents ?? []);
  const metrics = createScores({
    commitCount: commits.length,
    fileStats,
    totalFileTouches,
    directories,
    conflictPairs: allConflictPairs,
    pairCount,
    resolutionEvents,
    files: input.files ?? []
  });
  const interventions = recommendInterventions(metrics, hotspots, allConflictPairs);
  return {
    kind: 'frontier.mergeMetrics.repoShapeReport',
    version: 1,
    repository: input.repository ?? 'unknown',
    head: input.head,
    generatedAt: options.generatedAt ?? new Date().toISOString(),
    commitCount: commits.length,
    changedFileCount: fileStats.size,
    totalFileTouches,
    metrics,
    hotspots,
    directories,
    cochangeEdges,
    conflictPairs,
    resolutionEvents,
    interventions,
    evidence: {
      pairWindow,
      pairCount,
      conflictPairCount: allConflictPairs.length,
      displayedConflictPairCount: conflictPairs.length,
      resolutionEventCount: resolutionEvents.length,
      resolutionPathCount: uniqueSorted(resolutionEvents.flatMap((event) => event.paths)).length,
      fileSnapshotCount: input.files?.length ?? 0,
      classifierVersion: 1
    }
  };
}

export function analyzeRepoShapeCorpus(
  reports: readonly FrontierMergeMetricReport[],
  generatedAt = new Date().toISOString()
): FrontierMergeMetricCorpusReport {
  const interventionCounts = new Map<string, number>();
  for (const report of reports) {
    for (const intervention of report.interventions) {
      interventionCounts.set(intervention.id, (interventionCounts.get(intervention.id) ?? 0) + 1);
    }
  }
  return {
    kind: 'frontier.mergeMetrics.corpusReport',
    version: 1,
    generatedAt,
    repositories: reports,
    summary: {
      repositoryCount: reports.length,
      medianParallelismScore: median(reports.map((report) => report.metrics.parallelismScore)),
      medianCollisionRate: median(reports.map((report) => report.metrics.counterfactualCollisionRate)),
      medianHotspotTopShare: median(reports.map((report) => report.metrics.hotspotTopShare)),
      medianCentralCollisionRate: median(reports.map((report) => report.metrics.centralCollisionRate)),
      medianMergeResolutionEventRate: median(reports.map((report) => report.metrics.mergeResolutionEventRate)),
      topInterventions: [...interventionCounts.entries()]
        .map(([id, count]) => ({ id, count }))
        .sort((left, right) => right.count - left.count || left.id.localeCompare(right.id))
    }
  };
}

export function classifyPath(path: string): readonly FrontierMergeMetricPathKind[] {
  const normalized = normalizePath(path);
  const basename = normalized.split('/').at(-1) ?? normalized;
  const kinds = new Set<FrontierMergeMetricPathKind>();
  if (isGeneratedPath(normalized)) kinds.add('generated');
  if (isLockfile(basename)) kinds.add('lockfile');
  if (isTestPath(normalized)) kinds.add('test');
  if (isFixturePath(normalized)) kinds.add('fixture');
  if (isDocsPath(normalized)) kinds.add('docs');
  if (isHtmlPath(normalized)) kinds.add('html');
  if (isStylePath(normalized)) {
    kinds.add('style');
    kinds.add(isScopedCssPath(normalized) ? 'scoped-css' : 'global-css');
  }
  if (isConfigPath(normalized)) kinds.add('config');
  if (isCentralPath(normalized)) kinds.add('central');
  if (isSourcePath(normalized)) kinds.add('source');
  if (kinds.size === 0) kinds.add('other');
  return [...kinds].sort();
}

export function analyzeCorrelatedWork(
  input: readonly FrontierMergeMetricWorkEvent[] | { readonly events: readonly FrontierMergeMetricWorkEvent[] },
  options: FrontierMergeMetricCorrelatedWorkOptions = {}
): FrontierMergeMetricCorrelatedWorkReport {
  const rawEvents = Array.isArray(input)
    ? input
    : (input as { readonly events: readonly FrontierMergeMetricWorkEvent[] }).events;
  const events = normalizeWorkEvents(rawEvents);
  const minTouches = positiveInteger(options.minTouches, 2);
  const minTasks = positiveInteger(options.minTasks, 2);
  const regionStats = createCorrelatedRegionStats(events);
  const regions = [...regionStats.values()]
    .map(freezeCorrelatedRegion)
    .filter((region) => region.touches >= minTouches || region.taskCount >= minTasks || region.failureRate > 0)
    .sort((left, right) => right.pressureScore - left.pressureScore || left.key.localeCompare(right.key))
    .slice(0, positiveInteger(options.topRegions, 30));
  const pairs = createCorrelatedPairs(events, positiveInteger(options.topPairs, 30));
  const suggestions = createCorrelatedWorkSuggestions(regions, pairs);
  return {
    kind: 'frontier.mergeMetrics.correlatedWorkReport',
    version: 1,
    generatedAt: options.generatedAt ?? new Date().toISOString(),
    events,
    regions,
    pairs,
    suggestions,
    feedback: createCorrelatedWorkFeedback(suggestions),
    summary: {
      eventCount: events.length,
      runCount: new Set(events.map((event) => event.runId).filter(Boolean)).size,
      taskCount: new Set(events.map((event) => event.taskId ?? event.jobId ?? event.id).filter(Boolean)).size,
      agentCount: new Set(events.map((event) => event.agentId).filter(Boolean)).size,
      regionTouchCount: events.reduce((total, event) => total + normalizedWorkRegions(event).length, 0),
      correlatedRegionCount: regions.length,
      correlatedPairCount: pairs.length,
      suggestionCount: suggestions.length,
      highSeveritySuggestionCount: suggestions.filter((suggestion) => suggestion.severity === 'high').length,
      outcomeCounts: countWorkOutcomes(events)
    }
  };
}

export function resolveMergeMetricTimeRange(
  range: FrontierMergeMetricTimeRange | undefined,
  options: {
    readonly generatedAt?: string;
    readonly defaultBasis?: FrontierMergeMetricTimeBasis;
  } = {}
): FrontierMergeMetricResolvedTimeRange {
  const basis = range?.basis ?? options.defaultBasis ?? 'event-time';
  const generatedAtMs = options.generatedAt ? parseTimeInput(options.generatedAt, 'generatedAt') : Date.now();
  let sinceMs = range?.since === undefined ? undefined : parseTimeInput(range.since, 'timeRange.since');
  let untilMs = range?.until === undefined ? undefined : parseTimeInput(range.until, 'timeRange.until');
  if (range?.lastDays !== undefined) {
    if (range.lastDays <= 0) throw new Error('timeRange.lastDays must be positive');
    const lastMs = range.lastDays * 24 * 60 * 60 * 1000;
    untilMs ??= generatedAtMs;
    sinceMs = untilMs - lastMs;
  } else if (range?.lastMs !== undefined) {
    if (range.lastMs <= 0) throw new Error('timeRange.lastMs must be positive');
    untilMs ??= generatedAtMs;
    sinceMs = untilMs - range.lastMs;
  }
  if (sinceMs !== undefined && untilMs !== undefined && sinceMs >= untilMs) {
    throw new Error('timeRange.since must be before timeRange.until');
  }
  return {
    ...(sinceMs !== undefined ? { since: new Date(sinceMs).toISOString() } : {}),
    ...(untilMs !== undefined ? { until: new Date(untilMs).toISOString() } : {}),
    label: range?.label ?? labelForTimeRange(sinceMs, untilMs),
    basis
  };
}

export function filterMergeMetricCommitsByTimeRange(
  commits: readonly FrontierMergeMetricCommit[],
  range: FrontierMergeMetricTimeRange | FrontierMergeMetricResolvedTimeRange | undefined
): FrontierMergeMetricCommit[] {
  const resolved = isResolvedTimeRange(range)
    ? range
    : resolveMergeMetricTimeRange(range, { defaultBasis: 'commit-date' });
  return commits.filter((commit) => isTimeWithinRange(timeForCommit(commit, resolved.basis), resolved));
}

export function filterMergeMetricWorkEventsByTimeRange(
  events: readonly FrontierMergeMetricWorkEvent[],
  range: FrontierMergeMetricTimeRange | FrontierMergeMetricResolvedTimeRange | undefined
): FrontierMergeMetricWorkEvent[] {
  const resolved = isResolvedTimeRange(range)
    ? range
    : resolveMergeMetricTimeRange(range, { defaultBasis: 'completed-at' });
  return events.filter((event) => isTimeWithinRange(timeForWorkEvent(event, resolved.basis), resolved));
}

export function queryMergeHotspots(
  input: FrontierMergeMetricInput,
  options: FrontierMergeMetricHotspotQueryOptions = {}
): FrontierMergeMetricHotspotQueryReport {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const timeRange = resolveMergeMetricTimeRange(options.timeRange, {
    generatedAt,
    defaultBasis: options.timeBasis ?? 'commit-date'
  });
  const compareTo = options.compareTo
    ? resolveMergeMetricTimeRange(options.compareTo, {
        generatedAt,
        defaultBasis: options.compareTo.basis ?? options.timeBasis ?? 'commit-date'
      })
    : undefined;
  const currentInput = filterRepoInputByTimeRange(input, timeRange);
  const previousInput = compareTo ? filterRepoInputByTimeRange(input, compareTo) : undefined;
  const currentReport = analyzeRepoShape(currentInput, {
    ...options,
    generatedAt,
    topFiles: options.topHotspots ?? options.topFiles ?? 50,
    topCochanges: options.topEdges ?? options.topCochanges ?? 50
  });
  const previousReport = previousInput
    ? analyzeRepoShape(previousInput, {
        ...options,
        generatedAt,
        topFiles: options.topHotspots ?? options.topFiles ?? 50,
        topCochanges: options.topEdges ?? options.topCochanges ?? 50
      })
    : undefined;
  const previousByKey = new Map((previousReport?.hotspots ?? []).map((hotspot) => [`file:${hotspot.path}`, gitMetricsForHotspot(hotspot, previousReport!)]));
  const currentKeys = new Set<string>();
  const regions = currentReport.hotspots.map((hotspot) => {
    const key = `file:${hotspot.path}`;
    currentKeys.add(key);
    return createGitHotspotRegion(hotspot, currentReport, previousByKey.get(key));
  });
  if (options.includeInactive && previousReport) {
    for (const hotspot of previousReport.hotspots) {
      const key = `file:${hotspot.path}`;
      if (currentKeys.has(key)) continue;
      regions.push(createGitHotspotRegion(createEmptyHotspot(hotspot.path), currentReport, previousByKey.get(key)));
    }
  }
  const filteredRegions = filterHotspotRegions(regions, options)
    .sort((left, right) => right.riskScore - left.riskScore || left.key.localeCompare(right.key))
    .slice(0, positiveInteger(options.topHotspots, positiveInteger(options.topFiles, 50)));
  const edges = createGitHotspotEdges(currentReport, previousReport, options);
  return createHotspotQueryReport({
    source: 'git',
    repository: currentReport.repository,
    head: currentReport.head,
    generatedAt,
    timeRange,
    compareTo,
    regions: filteredRegions,
    edges,
    suggestions: gitSuggestionsForHotspotRegions(filteredRegions),
    currentEventCount: currentInput.commits.length,
    previousEventCount: previousInput?.commits.length ?? 0
  });
}

export function queryCorrelatedWorkHotspots(
  input: readonly FrontierMergeMetricWorkEvent[] | { readonly events: readonly FrontierMergeMetricWorkEvent[] },
  options: FrontierMergeMetricHotspotQueryOptions = {}
): FrontierMergeMetricHotspotQueryReport {
  const rawEvents = Array.isArray(input)
    ? input
    : (input as { readonly events: readonly FrontierMergeMetricWorkEvent[] }).events;
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const timeRange = resolveMergeMetricTimeRange(options.timeRange, {
    generatedAt,
    defaultBasis: options.timeBasis ?? 'completed-at'
  });
  const compareTo = options.compareTo
    ? resolveMergeMetricTimeRange(options.compareTo, {
        generatedAt,
        defaultBasis: options.compareTo.basis ?? options.timeBasis ?? 'completed-at'
      })
    : undefined;
  const currentEvents = filterMergeMetricWorkEventsByTimeRange(rawEvents, timeRange);
  const previousEvents = compareTo ? filterMergeMetricWorkEventsByTimeRange(rawEvents, compareTo) : undefined;
  const currentReport = analyzeCorrelatedWork(currentEvents, {
    ...options,
    generatedAt,
    topRegions: options.topHotspots ?? options.topRegions ?? 50,
    topPairs: options.topEdges ?? options.topPairs ?? 50
  });
  const previousReport = previousEvents
    ? analyzeCorrelatedWork(previousEvents, {
        ...options,
        generatedAt,
        topRegions: options.topHotspots ?? options.topRegions ?? 50,
        topPairs: options.topEdges ?? options.topPairs ?? 50
      })
    : undefined;
  const previousByKey = new Map((previousReport?.regions ?? []).map((region) => [region.key, semanticMetricsForRegion(region, previousReport!)]));
  const currentKeys = new Set<string>();
  const regions = currentReport.regions.map((region) => {
    currentKeys.add(region.key);
    return createSemanticHotspotRegion(region, currentReport, previousByKey.get(region.key));
  });
  if (options.includeInactive && previousReport) {
    for (const region of previousReport.regions) {
      if (currentKeys.has(region.key)) continue;
      regions.push(createSemanticHotspotRegion(createInactiveCorrelatedRegion(region), currentReport, previousByKey.get(region.key)));
    }
  }
  const filteredRegions = filterHotspotRegions(regions, options)
    .sort((left, right) => right.riskScore - left.riskScore || left.key.localeCompare(right.key))
    .slice(0, positiveInteger(options.topHotspots, positiveInteger(options.topRegions, 50)));
  const edges = createSemanticHotspotEdges(currentReport, previousReport, options);
  return createHotspotQueryReport({
    source: 'semantic-work',
    generatedAt,
    timeRange,
    compareTo,
    regions: filteredRegions,
    edges,
    suggestions: currentReport.suggestions,
    currentEventCount: currentEvents.length,
    previousEventCount: previousEvents?.length ?? 0
  });
}

export function renderRepoShapeMarkdown(report: FrontierMergeMetricReport | FrontierMergeMetricCorpusReport): string {
  return report.kind === 'frontier.mergeMetrics.corpusReport'
    ? renderCorpusMarkdown(report)
    : renderSingleMarkdown(report);
}

export function renderCorrelatedWorkMarkdown(report: FrontierMergeMetricCorrelatedWorkReport): string {
  return [
    '# Correlated Work Report',
    '',
    `- events: ${report.summary.eventCount}`,
    `- tasks: ${report.summary.taskCount}`,
    `- regions: ${report.summary.correlatedRegionCount}`,
    `- suggestions: ${report.summary.suggestionCount}`,
    '',
    '## Hot Regions',
    '',
    '| Region | Kind | Touches | Tasks | Failure | Pressure |',
    '| --- | --- | ---: | ---: | ---: | ---: |',
    ...report.regions.slice(0, 15).map((region) => `| \`${region.label}\` | ${region.kind} | ${region.touches} | ${region.taskCount} | ${(region.failureRate * 100).toFixed(1)}% | ${region.pressureScore.toFixed(2)} |`),
    '',
    '## Correlated Pairs',
    '',
    '| Left | Right | Tasks | Pressure |',
    '| --- | --- | ---: | ---: |',
    ...report.pairs.slice(0, 12).map((pair) => `| \`${pair.leftLabel}\` | \`${pair.rightLabel}\` | ${pair.taskCount} | ${pair.pressureScore.toFixed(2)} |`),
    '',
    '## Suggestions',
    '',
    ...(report.suggestions.length
      ? report.suggestions.map((suggestion) => `- **${suggestion.title}** (${suggestion.severity}, ${suggestion.action}): ${suggestion.reason}`)
      : ['- No correlated-work suggestion was triggered by this sample.'])
  ].join('\n');
}

export function renderHotspotQueryMarkdown(report: FrontierMergeMetricHotspotQueryReport): string {
  return [
    '# Merge Hotspot Query',
    '',
    `- source: ${report.source}`,
    ...(report.repository ? [`- repository: ${report.repository}`] : []),
    `- current window: ${report.timeRange.label}`,
    ...(report.compareTo ? [`- compare window: ${report.compareTo.label}`] : []),
    `- basis: ${report.timeRange.basis}`,
    `- regions: ${report.summary.regionCount}`,
    `- rising regions: ${report.summary.risingRegionCount}`,
    `- high-risk regions: ${report.summary.highRiskRegionCount}`,
    '',
    '## Hot Regions',
    '',
    '| Region | Source | Touches | Trend | Risk | Reasons |',
    '| --- | --- | ---: | --- | ---: | --- |',
    ...report.regions.slice(0, 20).map((region) => `| \`${region.label}\` | ${region.source} | ${region.current.touches} | ${region.trend.direction} | ${region.riskScore.toFixed(2)} | ${region.reasons.join(', ') || 'observed activity'} |`),
    '',
    '## Hot Edges',
    '',
    '| Left | Right | Touches | Trend | Risk |',
    '| --- | --- | ---: | --- | ---: |',
    ...(report.edges.length
      ? report.edges.slice(0, 15).map((edge) => `| \`${edge.leftLabel}\` | \`${edge.rightLabel}\` | ${edge.currentTouches} | ${edge.trend.direction} | ${edge.riskScore.toFixed(2)} |`)
      : ['| No correlated edge passed the query filters. |  | 0 | stable | 0.00 |']),
    '',
    '## Feedback',
    '',
    `- avoid concurrent regions: ${report.feedback.avoidConcurrentRegionKeys.length}`,
    `- preferred leases: ${report.feedback.preferredLeaseKeys.length}`,
    `- split-task candidates: ${report.feedback.splitTaskRegionKeys.length}`,
    `- refactor candidates: ${report.feedback.refactorCandidateRegionKeys.length}`,
    `- gate candidates: ${report.feedback.gateCandidateRegionKeys.length}`,
    '',
    '## Suggestions',
    '',
    ...(report.suggestions.length
      ? report.suggestions.map((suggestion) => `- **${suggestion.title}** (${suggestion.severity}, ${suggestion.action}): ${suggestion.reason}`)
      : ['- No query suggestion was triggered by this sample.'])
  ].join('\n');
}

const workOutcomeValues = [
  'applied',
  'auto-merged',
  'clean-apply',
  'stale',
  'conflict',
  'gate-failed',
  'human-needed',
  'rejected',
  'rerun',
  'no-change',
  'research-complete',
  'unknown'
] as const satisfies readonly FrontierMergeMetricWorkOutcome[];

interface MutableCorrelatedRegion {
  key: string;
  kind: FrontierMergeMetricWorkRegionKind;
  file?: string;
  symbol?: string;
  label: string;
  touches: number;
  tasks: Set<string>;
  agents: Set<string>;
  runs: Set<string>;
  lanes: Set<string>;
  paths: Set<string>;
  outcomeCounts: Record<FrontierMergeMetricWorkOutcome, number>;
}

interface MutableCorrelatedPair {
  leftKey: string;
  rightKey: string;
  leftLabel: string;
  rightLabel: string;
  touches: number;
  tasks: Set<string>;
  runs: Set<string>;
  outcomeCounts: Record<FrontierMergeMetricWorkOutcome, number>;
}

function normalizeWorkEvents(events: readonly FrontierMergeMetricWorkEvent[]): FrontierMergeMetricWorkEvent[] {
  return events.map((event, index) => {
    const changedPaths = uniqueSorted((event.changedPaths ?? []).map(normalizePath).filter(Boolean));
    const regionMap = new Map<string, FrontierMergeMetricWorkRegion>();
    for (const path of changedPaths) {
      const region = normalizeWorkRegion({ kind: 'file', file: path });
      regionMap.set(region.key!, region);
    }
    for (const rawRegion of event.changedRegions ?? []) {
      const region = normalizeWorkRegion(rawRegion);
      regionMap.set(region.key!, region);
    }
    return {
      ...event,
      kind: 'frontier.mergeMetrics.correlatedWorkEvent',
      version: 1,
      id: event.id ?? `event-${index + 1}`,
      changedPaths,
      changedRegions: [...regionMap.values()].sort((left, right) => left.key!.localeCompare(right.key!)),
      outcome: normalizeWorkOutcome(event.outcome)
    };
  });
}

function normalizeWorkRegion(region: FrontierMergeMetricWorkRegion): FrontierMergeMetricWorkRegion & { readonly key: string } {
  const file = normalizeOptionalPath(region.file ?? region.path);
  const symbol = normalizeOptionalToken(region.symbol ?? region.exportName ?? region.selector ?? region.packageName);
  const key = normalizeOptionalToken(region.key) ?? createWorkRegionKey({ ...region, file, symbol });
  return {
    ...region,
    key,
    file: file ?? region.file,
    symbol: region.symbol ?? region.exportName ?? region.selector,
    leaseKey: normalizeOptionalToken(region.leaseKey) ?? key
  };
}

function createWorkRegionKey(region: FrontierMergeMetricWorkRegion & { readonly file?: string; readonly symbol?: string }): string {
  const parts: string[] = [region.kind];
  if (region.packageName) parts.push(`package=${normalizeOptionalToken(region.packageName)}`);
  if (region.file) parts.push(`file=${region.file}`);
  if (region.symbol) parts.push(`symbol=${region.symbol}`);
  if (!region.file && !region.symbol && region.path) parts.push(`path=${normalizePath(region.path)}`);
  return parts.filter(Boolean).join('|');
}

function normalizedWorkRegions(event: FrontierMergeMetricWorkEvent): FrontierMergeMetricWorkRegion[] {
  if (event.changedRegions?.length) return event.changedRegions.map(normalizeWorkRegion);
  return (event.changedPaths ?? []).map((path) => normalizeWorkRegion({ kind: 'file', file: path }));
}

function createCorrelatedRegionStats(events: readonly FrontierMergeMetricWorkEvent[]): Map<string, MutableCorrelatedRegion> {
  const stats = new Map<string, MutableCorrelatedRegion>();
  events.forEach((event, index) => {
    const outcome = normalizeWorkOutcome(event.outcome);
    const taskId = event.taskId ?? event.jobId ?? event.id ?? `event-${index + 1}`;
    const regions = uniqueRegions(normalizedWorkRegions(event));
    for (const region of regions) {
      const key = region.key!;
      const stat = stats.get(key) ?? createMutableCorrelatedRegion(region);
      stat.touches += 1;
      stat.tasks.add(taskId);
      if (event.agentId) stat.agents.add(event.agentId);
      if (event.runId) stat.runs.add(event.runId);
      if (event.lane) stat.lanes.add(event.lane);
      for (const path of event.changedPaths ?? []) stat.paths.add(normalizePath(path));
      if (region.file) stat.paths.add(region.file);
      stat.outcomeCounts[outcome] += 1;
      stats.set(key, stat);
    }
  });
  return stats;
}

function createMutableCorrelatedRegion(region: FrontierMergeMetricWorkRegion & { readonly key: string }): MutableCorrelatedRegion {
  const symbol = region.symbol ?? region.exportName ?? region.selector;
  return {
    key: region.key,
    kind: region.kind,
    file: region.file,
    symbol,
    label: labelForWorkRegion(region),
    touches: 0,
    tasks: new Set<string>(),
    agents: new Set<string>(),
    runs: new Set<string>(),
    lanes: new Set<string>(),
    paths: new Set<string>(),
    outcomeCounts: emptyWorkOutcomeCounts()
  };
}

function freezeCorrelatedRegion(stat: MutableCorrelatedRegion): FrontierMergeMetricCorrelatedRegion {
  const conflictRate = ratio(stat.outcomeCounts.conflict, stat.touches);
  const staleRate = ratio(stat.outcomeCounts.stale, stat.touches);
  const gateFailureRate = ratio(stat.outcomeCounts['gate-failed'], stat.touches);
  const humanNeededRate = ratio(stat.outcomeCounts['human-needed'], stat.touches);
  const failureRate = ratio(
    stat.outcomeCounts.conflict +
      stat.outcomeCounts.stale +
      stat.outcomeCounts['gate-failed'] +
      stat.outcomeCounts['human-needed'] +
      stat.outcomeCounts.rejected,
    stat.touches
  );
  return {
    key: stat.key,
    kind: stat.kind,
    file: stat.file,
    symbol: stat.symbol,
    label: stat.label,
    touches: stat.touches,
    taskCount: stat.tasks.size,
    agentCount: stat.agents.size,
    runCount: stat.runs.size,
    lanes: uniqueSorted([...stat.lanes]),
    paths: uniqueSorted([...stat.paths]),
    outcomeCounts: stat.outcomeCounts,
    pressureScore: correlatedPressureScore({
      touches: stat.touches,
      taskCount: stat.tasks.size,
      agentCount: stat.agents.size,
      runCount: stat.runs.size,
      conflictRate,
      staleRate,
      gateFailureRate,
      humanNeededRate,
      failureRate,
      path: stat.file,
      kind: stat.kind
    }),
    failureRate,
    conflictRate,
    staleRate,
    gateFailureRate,
    humanNeededRate
  };
}

function createCorrelatedPairs(events: readonly FrontierMergeMetricWorkEvent[], limit: number): FrontierMergeMetricCorrelatedPair[] {
  const pairs = new Map<string, MutableCorrelatedPair>();
  events.forEach((event, index) => {
    const regions = uniqueRegions(normalizedWorkRegions(event))
      .sort((left, right) => left.key!.localeCompare(right.key!))
      .slice(0, 80);
    const outcome = normalizeWorkOutcome(event.outcome);
    const taskId = event.taskId ?? event.jobId ?? event.id ?? `event-${index + 1}`;
    for (let leftIndex = 0; leftIndex < regions.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < regions.length; rightIndex += 1) {
        const left = regions[leftIndex]!;
        const right = regions[rightIndex]!;
        const key = `${left.key}\0${right.key}`;
        const pair = pairs.get(key) ?? {
          leftKey: left.key!,
          rightKey: right.key!,
          leftLabel: labelForWorkRegion(left),
          rightLabel: labelForWorkRegion(right),
          touches: 0,
          tasks: new Set<string>(),
          runs: new Set<string>(),
          outcomeCounts: emptyWorkOutcomeCounts()
        };
        pair.touches += 1;
        pair.tasks.add(taskId);
        if (event.runId) pair.runs.add(event.runId);
        pair.outcomeCounts[outcome] += 1;
        pairs.set(key, pair);
      }
    }
  });
  return [...pairs.values()]
    .map((pair) => freezeCorrelatedPair(pair))
    .filter((pair) => pair.taskCount >= 2 || pair.pressureScore >= 6)
    .sort((left, right) => right.pressureScore - left.pressureScore || left.leftKey.localeCompare(right.leftKey))
    .slice(0, limit);
}

function freezeCorrelatedPair(pair: MutableCorrelatedPair): FrontierMergeMetricCorrelatedPair {
  const failureTouches = pair.outcomeCounts.conflict +
    pair.outcomeCounts.stale +
    pair.outcomeCounts['gate-failed'] +
    pair.outcomeCounts['human-needed'] +
    pair.outcomeCounts.rejected;
  const failureRate = ratio(failureTouches, pair.touches);
  return {
    leftKey: pair.leftKey,
    rightKey: pair.rightKey,
    leftLabel: pair.leftLabel,
    rightLabel: pair.rightLabel,
    taskCount: pair.tasks.size,
    runCount: pair.runs.size,
    touches: pair.touches,
    outcomeCounts: pair.outcomeCounts,
    pressureScore: Number((pair.touches + pair.tasks.size * 1.5 + pair.runs.size + failureRate * 8).toFixed(2))
  };
}

function createCorrelatedWorkSuggestions(
  regions: readonly FrontierMergeMetricCorrelatedRegion[],
  pairs: readonly FrontierMergeMetricCorrelatedPair[]
): FrontierMergeMetricWorkSuggestion[] {
  const suggestions: FrontierMergeMetricWorkSuggestion[] = [];
  for (const region of regions) {
    const coordinationRate = Math.max(region.conflictRate, region.staleRate, region.humanNeededRate);
    if (region.taskCount >= 2 && coordinationRate >= 0.2) {
      suggestions.push({
        id: `lease:${region.key}`,
        title: 'Lease correlated semantic region',
        reason: `${region.label} has repeated conflict, stale, or human-needed outcomes across ${region.taskCount} tasks.`,
        action: 'lease',
        severity: coordinationRate >= 0.35 || region.taskCount >= 4 ? 'high' : 'medium',
        regionKeys: [region.key],
        leaseKeys: [region.key],
        taskHint: 'Route one writer at a time through this semantic region until the pressure drops.'
      });
    }
    if (region.gateFailureRate >= 0.25 && region.taskCount >= 2) {
      suggestions.push({
        id: `gate:${region.key}`,
        title: 'Attach focused gate to hot region',
        reason: `${region.label} is repeatedly reaching admission with failing proof.`,
        action: 'gate',
        severity: region.gateFailureRate >= 0.5 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Require a focused gate before patch admission for tasks touching this region.'
      });
    }
    if (region.touches >= 4 && region.agentCount >= 2) {
      suggestions.push({
        id: `split:${region.key}`,
        title: 'Split hot task surface',
        reason: `${region.label} was touched ${region.touches} times by ${region.agentCount} agents.`,
        action: 'split-task',
        severity: region.failureRate >= 0.25 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Break future prompts into narrower symbol, selector, or fixture-owned tasks.'
      });
    }
    if (region.file && classifyPath(region.file).includes('central') && region.touches >= 3) {
      suggestions.push({
        id: `refactor:central:${region.key}`,
        title: 'Generate or shard central registry',
        reason: `${region.label} is a central file receiving repeated semantic edits.`,
        action: 'refactor',
        severity: region.failureRate >= 0.2 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Move feature additions into owned declarations and generate the central output.'
      });
    }
    if ((region.kind === 'css-selector' || region.file && classifyPath(region.file).includes('global-css')) && region.touches >= 2) {
      suggestions.push({
        id: `refactor:style:${region.key}`,
        title: 'Scope style ownership',
        reason: `${region.label} is a style surface with correlated edits.`,
        action: 'refactor',
        severity: region.failureRate >= 0.25 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Prefer component, module, token, or layer-scoped ownership for future style tasks.'
      });
    }
    if (region.kind === 'fixture-family' && region.touches >= 2) {
      suggestions.push({
        id: `refactor:fixture:${region.key}`,
        title: 'Split fixture family',
        reason: `${region.label} is a fixture surface shared by multiple tasks.`,
        action: 'refactor',
        severity: region.failureRate >= 0.25 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Split broad fixtures into focused fixtures tied to semantic regions.'
      });
    }
  }
  for (const pair of pairs) {
    if (pair.taskCount < 2 || pair.pressureScore < 5) continue;
    suggestions.push({
      id: `route:${pair.leftKey}:${pair.rightKey}`,
      title: 'Route correlated regions together',
      reason: `${pair.leftLabel} and ${pair.rightLabel} repeatedly appear in the same tasks or failed admissions.`,
      action: 'route',
      severity: pair.pressureScore >= 9 ? 'high' : 'medium',
      regionKeys: [pair.leftKey, pair.rightKey],
      leaseKeys: [pair.leftKey, pair.rightKey],
      taskHint: 'Co-schedule these regions in one lane or split work so they no longer travel together implicitly.'
    });
  }
  return dedupeSuggestions(suggestions)
    .sort((left, right) => severityRank(right.severity) - severityRank(left.severity) || left.id.localeCompare(right.id))
    .slice(0, 24);
}

function createCorrelatedWorkFeedback(suggestions: readonly FrontierMergeMetricWorkSuggestion[]): FrontierMergeMetricCorrelatedWorkReport['feedback'] {
  return {
    avoidConcurrentRegionKeys: uniqueSorted(suggestions
      .filter((suggestion) => suggestion.action === 'lease' || suggestion.action === 'route')
      .flatMap((suggestion) => suggestion.regionKeys)),
    preferredLeaseKeys: uniqueSorted(suggestions.flatMap((suggestion) => suggestion.leaseKeys ?? [])),
    splitTaskRegionKeys: uniqueSorted(suggestions
      .filter((suggestion) => suggestion.action === 'split-task')
      .flatMap((suggestion) => suggestion.regionKeys)),
    refactorCandidateRegionKeys: uniqueSorted(suggestions
      .filter((suggestion) => suggestion.action === 'refactor')
      .flatMap((suggestion) => suggestion.regionKeys))
  };
}

function countWorkOutcomes(events: readonly FrontierMergeMetricWorkEvent[]): Record<FrontierMergeMetricWorkOutcome, number> {
  const counts = emptyWorkOutcomeCounts();
  for (const event of events) counts[normalizeWorkOutcome(event.outcome)] += 1;
  return counts;
}

function uniqueRegions(regions: readonly FrontierMergeMetricWorkRegion[]): (FrontierMergeMetricWorkRegion & { readonly key: string })[] {
  const byKey = new Map<string, FrontierMergeMetricWorkRegion & { readonly key: string }>();
  for (const region of regions) {
    const normalized = normalizeWorkRegion(region);
    byKey.set(normalized.key, normalized);
  }
  return [...byKey.values()];
}

function labelForWorkRegion(region: FrontierMergeMetricWorkRegion): string {
  const file = region.file ? normalizePath(region.file) : undefined;
  const name = region.symbol ?? region.exportName ?? region.selector ?? region.packageName;
  if (file && name) return `${file}#${name}`;
  if (file) return file;
  if (name) return `${region.kind}:${name}`;
  return region.key ?? region.kind;
}

function normalizeWorkOutcome(outcome: FrontierMergeMetricWorkOutcome | undefined): FrontierMergeMetricWorkOutcome {
  return outcome && workOutcomeValues.includes(outcome) ? outcome : 'unknown';
}

function normalizeOptionalPath(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const normalized = normalizePath(value.trim());
  return normalized || undefined;
}

function normalizeOptionalToken(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim();
  return normalized || undefined;
}

function emptyWorkOutcomeCounts(): Record<FrontierMergeMetricWorkOutcome, number> {
  return {
    applied: 0,
    'auto-merged': 0,
    'clean-apply': 0,
    stale: 0,
    conflict: 0,
    'gate-failed': 0,
    'human-needed': 0,
    rejected: 0,
    rerun: 0,
    'no-change': 0,
    'research-complete': 0,
    unknown: 0
  };
}

function correlatedPressureScore(input: {
  touches: number;
  taskCount: number;
  agentCount: number;
  runCount: number;
  conflictRate: number;
  staleRate: number;
  gateFailureRate: number;
  humanNeededRate: number;
  failureRate: number;
  path?: string;
  kind: FrontierMergeMetricWorkRegionKind;
}): number {
  const centralBonus = input.path && classifyPath(input.path).includes('central') ? 1.5 : 0;
  const globalStyleBonus = input.path && classifyPath(input.path).includes('global-css') ? 1 : 0;
  const fixtureBonus = input.kind === 'fixture-family' || input.path && classifyPath(input.path).includes('fixture') ? 0.75 : 0;
  const score = input.touches +
    input.taskCount * 1.4 +
    input.agentCount * 0.8 +
    input.runCount * 0.5 +
    input.failureRate * 7 +
    input.conflictRate * 4 +
    input.staleRate * 2 +
    input.gateFailureRate * 2 +
    input.humanNeededRate * 3 +
    centralBonus +
    globalStyleBonus +
    fixtureBonus;
  return Number(score.toFixed(2));
}

function dedupeSuggestions(suggestions: readonly FrontierMergeMetricWorkSuggestion[]): FrontierMergeMetricWorkSuggestion[] {
  const byId = new Map<string, FrontierMergeMetricWorkSuggestion>();
  for (const suggestion of suggestions) byId.set(suggestion.id, suggestion);
  return [...byId.values()];
}

function severityRank(severity: FrontierMergeMetricWorkSuggestion['severity']): number {
  if (severity === 'high') return 3;
  if (severity === 'medium') return 2;
  return 1;
}

function parseTimeInput(value: FrontierMergeMetricTimeInput, field: string): number {
  const time = value instanceof Date ? value.getTime() : typeof value === 'number' ? value : Date.parse(value);
  if (!Number.isFinite(time)) throw new Error(`${field} must be a valid date/time`);
  return time;
}

function isResolvedTimeRange(
  range: FrontierMergeMetricTimeRange | FrontierMergeMetricResolvedTimeRange | undefined
): range is FrontierMergeMetricResolvedTimeRange {
  return Boolean(range && typeof (range as FrontierMergeMetricResolvedTimeRange).basis === 'string' && typeof (range as FrontierMergeMetricResolvedTimeRange).label === 'string');
}

function labelForTimeRange(sinceMs: number | undefined, untilMs: number | undefined): string {
  if (sinceMs !== undefined && untilMs !== undefined) return `${new Date(sinceMs).toISOString()}..${new Date(untilMs).toISOString()}`;
  if (sinceMs !== undefined) return `since ${new Date(sinceMs).toISOString()}`;
  if (untilMs !== undefined) return `until ${new Date(untilMs).toISOString()}`;
  return 'all time';
}

function isTimeWithinRange(value: FrontierMergeMetricTimeInput | undefined, range: FrontierMergeMetricResolvedTimeRange): boolean {
  if (!range.since && !range.until) return true;
  if (value === undefined) return false;
  const time = parseTimeInput(value, 'event time');
  if (range.since && time < Date.parse(range.since)) return false;
  if (range.until && time >= Date.parse(range.until)) return false;
  return true;
}

function timeForCommit(
  commit: FrontierMergeMetricCommit,
  basis: FrontierMergeMetricTimeBasis
): FrontierMergeMetricTimeInput | undefined {
  if (basis === 'author-date') return commit.authorDate ?? commit.commitDate;
  return commit.commitDate ?? commit.authorDate;
}

function timeForWorkEvent(
  event: FrontierMergeMetricWorkEvent,
  basis: FrontierMergeMetricTimeBasis
): FrontierMergeMetricTimeInput | undefined {
  if (basis === 'started-at') return event.startedAt;
  if (basis === 'completed-at' || basis === 'event-time' || basis === 'observed-at' || basis === 'integration-at') {
    return event.completedAt ?? event.startedAt;
  }
  return event.completedAt ?? event.startedAt;
}

function filterRepoInputByTimeRange(
  input: FrontierMergeMetricInput,
  range: FrontierMergeMetricResolvedTimeRange
): FrontierMergeMetricInput {
  return {
    ...input,
    commits: filterMergeMetricCommitsByTimeRange(input.commits, range),
    resolutionEvents: (input.resolutionEvents ?? []).filter((event) => isTimeWithinRange(event.authorDate, range))
  };
}

function createHotspotQueryReport(input: {
  source: FrontierMergeMetricHotspotSource;
  repository?: string;
  head?: string;
  generatedAt: string;
  timeRange: FrontierMergeMetricResolvedTimeRange;
  compareTo?: FrontierMergeMetricResolvedTimeRange;
  regions: readonly FrontierMergeMetricHotspotQueryRegion[];
  edges: readonly FrontierMergeMetricHotspotQueryEdge[];
  suggestions: readonly FrontierMergeMetricWorkSuggestion[];
  currentEventCount: number;
  previousEventCount: number;
}): FrontierMergeMetricHotspotQueryReport {
  const suggestions = dedupeSuggestions(input.suggestions);
  const risingHotspotKeys = uniqueSorted(input.regions
    .filter((region) => region.trend.direction === 'new' || region.trend.direction === 'spiking' || region.trend.direction === 'heating')
    .map((region) => region.key));
  const feedback = {
    avoidConcurrentRegionKeys: uniqueSorted([
      ...suggestions
        .filter((suggestion) => suggestion.action === 'lease' || suggestion.action === 'route')
        .flatMap((suggestion) => suggestion.regionKeys),
      ...input.regions
        .filter((region) => region.riskScore >= 12 || region.current.conflictRate >= 0.2 || region.current.humanNeededRate >= 0.2)
        .map((region) => region.key)
    ]),
    preferredLeaseKeys: uniqueSorted([
      ...suggestions.flatMap((suggestion) => suggestion.leaseKeys ?? []),
      ...input.regions
        .filter((region) => region.riskScore >= 12 || region.trend.direction === 'spiking')
        .map((region) => region.key)
    ]),
    splitTaskRegionKeys: uniqueSorted([
      ...suggestions
        .filter((suggestion) => suggestion.action === 'split-task')
        .flatMap((suggestion) => suggestion.regionKeys),
      ...input.regions
        .filter((region) => region.current.agents >= 2 && region.current.touches >= 3)
        .map((region) => region.key)
    ]),
    refactorCandidateRegionKeys: uniqueSorted(suggestions
      .filter((suggestion) => suggestion.action === 'refactor')
      .flatMap((suggestion) => suggestion.regionKeys)),
    gateCandidateRegionKeys: uniqueSorted([
      ...suggestions
        .filter((suggestion) => suggestion.action === 'gate')
        .flatMap((suggestion) => suggestion.regionKeys),
      ...input.regions
        .filter((region) => region.current.gateFailureRate >= 0.2 || region.current.resolutionTouches > 0)
        .map((region) => region.key)
    ]),
    risingHotspotKeys
  };
  return {
    kind: 'frontier.mergeMetrics.hotspotQueryReport',
    version: 1,
    generatedAt: input.generatedAt,
    source: input.source,
    repository: input.repository,
    head: input.head,
    timeRange: input.timeRange,
    compareTo: input.compareTo,
    regions: input.regions,
    edges: input.edges,
    suggestions,
    feedback,
    summary: {
      currentEventCount: input.currentEventCount,
      previousEventCount: input.previousEventCount,
      regionCount: input.regions.length,
      edgeCount: input.edges.length,
      risingRegionCount: risingHotspotKeys.length,
      highRiskRegionCount: input.regions.filter((region) => region.riskScore >= 12).length
    }
  };
}

function createGitHotspotRegion(
  hotspot: FrontierMergeMetricHotspot,
  report: FrontierMergeMetricReport,
  previous: FrontierMergeMetricHotspotQueryMetrics | undefined
): FrontierMergeMetricHotspotQueryRegion {
  const current = gitMetricsForHotspot(hotspot, report);
  const trend = trendForMetrics(current, previous);
  const riskScore = hotspotRiskScore(current, previous, hotspot.riskTags, trend);
  return {
    key: `file:${hotspot.path}`,
    source: 'git',
    label: hotspot.path,
    kind: 'file',
    file: hotspot.path,
    path: hotspot.path,
    kinds: hotspot.kinds,
    riskTags: hotspot.riskTags,
    current,
    previous,
    trend,
    riskScore,
    reasons: hotspotReasons(current, previous, hotspot.riskTags, trend)
  };
}

function gitMetricsForHotspot(
  hotspot: FrontierMergeMetricHotspot,
  report: FrontierMergeMetricReport
): FrontierMergeMetricHotspotQueryMetrics {
  const conflictTouches = report.conflictPairs.filter((pair) => pair.sharedPaths.includes(hotspot.path)).length;
  const resolutionTouches = report.resolutionEvents.filter((event) => event.paths.includes(hotspot.path)).length;
  const cochangeDegree = report.cochangeEdges.filter((edge) => edge.left === hotspot.path || edge.right === hotspot.path).length;
  const failures = conflictTouches + resolutionTouches;
  const pressureScore = Number((
    hotspot.touches +
    hotspot.commits * 1.2 +
    hotspot.riskTags.length * 1.5 +
    conflictTouches * 2 +
    resolutionTouches * 2.5 +
    cochangeDegree * 0.75
  ).toFixed(2));
  return {
    touches: hotspot.touches,
    commits: hotspot.commits,
    tasks: 0,
    agents: 0,
    runs: 0,
    additions: hotspot.additions,
    deletions: hotspot.deletions,
    failures,
    conflictRate: ratio(conflictTouches, report.evidence.conflictPairCount),
    staleRate: 0,
    gateFailureRate: 0,
    humanNeededRate: 0,
    failureRate: ratio(failures, Math.max(1, hotspot.touches)),
    resolutionTouches,
    cochangeDegree,
    pressureScore
  };
}

function createEmptyHotspot(path: string): FrontierMergeMetricHotspot {
  const kinds = classifyPath(path);
  return {
    path,
    touches: 0,
    commits: 0,
    additions: 0,
    deletions: 0,
    kinds,
    riskTags: riskTagsForPath(path, kinds)
  };
}

function createSemanticHotspotRegion(
  region: FrontierMergeMetricCorrelatedRegion,
  report: FrontierMergeMetricCorrelatedWorkReport,
  previous: FrontierMergeMetricHotspotQueryMetrics | undefined
): FrontierMergeMetricHotspotQueryRegion {
  const current = semanticMetricsForRegion(region, report);
  const trend = trendForMetrics(current, previous);
  const pathKinds = region.file ? classifyPath(region.file) : [];
  const riskTags = region.file ? riskTagsForPath(region.file, pathKinds) : [];
  const riskScore = hotspotRiskScore(current, previous, riskTags, trend);
  return {
    key: region.key,
    source: 'semantic-work',
    label: region.label,
    kind: region.kind,
    file: region.file,
    path: region.file,
    symbol: region.symbol,
    kinds: pathKinds,
    riskTags,
    current,
    previous,
    trend,
    riskScore,
    reasons: hotspotReasons(current, previous, riskTags, trend)
  };
}

function semanticMetricsForRegion(
  region: FrontierMergeMetricCorrelatedRegion,
  report: FrontierMergeMetricCorrelatedWorkReport
): FrontierMergeMetricHotspotQueryMetrics {
  const cochangeDegree = report.pairs.filter((pair) => pair.leftKey === region.key || pair.rightKey === region.key).length;
  const failures = region.outcomeCounts.conflict +
    region.outcomeCounts.stale +
    region.outcomeCounts['gate-failed'] +
    region.outcomeCounts['human-needed'] +
    region.outcomeCounts.rejected;
  return {
    touches: region.touches,
    commits: 0,
    tasks: region.taskCount,
    agents: region.agentCount,
    runs: region.runCount,
    additions: 0,
    deletions: 0,
    failures,
    conflictRate: region.conflictRate,
    staleRate: region.staleRate,
    gateFailureRate: region.gateFailureRate,
    humanNeededRate: region.humanNeededRate,
    failureRate: region.failureRate,
    resolutionTouches: 0,
    cochangeDegree,
    pressureScore: region.pressureScore
  };
}

function createInactiveCorrelatedRegion(region: FrontierMergeMetricCorrelatedRegion): FrontierMergeMetricCorrelatedRegion {
  return {
    ...region,
    touches: 0,
    taskCount: 0,
    agentCount: 0,
    runCount: 0,
    outcomeCounts: emptyWorkOutcomeCounts(),
    pressureScore: 0,
    failureRate: 0,
    conflictRate: 0,
    staleRate: 0,
    gateFailureRate: 0,
    humanNeededRate: 0
  };
}

function trendForMetrics(
  current: FrontierMergeMetricHotspotQueryMetrics,
  previous: FrontierMergeMetricHotspotQueryMetrics | undefined
): FrontierMergeMetricHotspotTrend {
  const currentTouches = current.touches;
  const previousTouches = previous?.touches ?? 0;
  if (currentTouches === 0 && previousTouches > 0) {
    return { direction: 'inactive', deltaTouches: -previousTouches, ratio: 0 };
  }
  if (currentTouches > 0 && previousTouches === 0) {
    return { direction: 'new', deltaTouches: currentTouches, ratio: 0 };
  }
  const deltaTouches = currentTouches - previousTouches;
  const touchRatio = previousTouches > 0 ? currentTouches / previousTouches : 0;
  const ratioValue = Number(touchRatio.toFixed(4));
  if (touchRatio >= 2 && deltaTouches >= 2) return { direction: 'spiking', deltaTouches, ratio: ratioValue };
  if (touchRatio > 1.15 || current.pressureScore > (previous?.pressureScore ?? 0) + 2) {
    return { direction: 'heating', deltaTouches, ratio: ratioValue };
  }
  if (touchRatio < 0.75 && deltaTouches < 0) return { direction: 'cooling', deltaTouches, ratio: ratioValue };
  return { direction: 'stable', deltaTouches, ratio: ratioValue };
}

function hotspotRiskScore(
  current: FrontierMergeMetricHotspotQueryMetrics,
  previous: FrontierMergeMetricHotspotQueryMetrics | undefined,
  riskTags: readonly string[],
  trend: FrontierMergeMetricHotspotTrend
): number {
  const trendBonus = trend.direction === 'spiking' ? 4 : trend.direction === 'new' || trend.direction === 'heating' ? 2 : 0;
  const tagBonus = riskTags.reduce((total, tag) => total + (tag === 'central' || tag === 'global-css' ? 2 : 1), 0);
  const previousPressure = previous?.pressureScore ?? 0;
  const pressureDelta = Math.max(0, current.pressureScore - previousPressure);
  const score = current.pressureScore +
    current.failureRate * 8 +
    current.conflictRate * 4 +
    current.gateFailureRate * 3 +
    current.humanNeededRate * 3 +
    current.cochangeDegree * 0.5 +
    tagBonus +
    trendBonus +
    pressureDelta * 0.25;
  return Number(score.toFixed(2));
}

function hotspotReasons(
  current: FrontierMergeMetricHotspotQueryMetrics,
  previous: FrontierMergeMetricHotspotQueryMetrics | undefined,
  riskTags: readonly string[],
  trend: FrontierMergeMetricHotspotTrend
): string[] {
  const reasons: string[] = [];
  if (trend.direction === 'new') reasons.push('new in window');
  if (trend.direction === 'spiking' || trend.direction === 'heating') reasons.push(`trend ${trend.direction}`);
  if (current.failureRate >= 0.25) reasons.push(`failure ${(current.failureRate * 100).toFixed(1)}%`);
  if (current.conflictRate >= 0.1) reasons.push('conflict pressure');
  if (current.gateFailureRate >= 0.2) reasons.push('gate pressure');
  if (current.resolutionTouches > 0) reasons.push('observed merge resolution');
  if (current.cochangeDegree >= 2) reasons.push('high co-change degree');
  for (const tag of riskTags) reasons.push(tag);
  if (previous && current.touches > previous.touches) reasons.push(`+${current.touches - previous.touches} touches`);
  return uniqueSorted(reasons);
}

function filterHotspotRegions(
  regions: readonly FrontierMergeMetricHotspotQueryRegion[],
  options: FrontierMergeMetricHotspotQueryOptions
): FrontierMergeMetricHotspotQueryRegion[] {
  const prefixes = options.pathPrefix === undefined
    ? undefined
    : typeof options.pathPrefix === 'string'
      ? [normalizePath(options.pathPrefix)]
      : options.pathPrefix.map(normalizePath);
  const regionKinds = options.regionKind === undefined
    ? undefined
    : Array.isArray(options.regionKind)
      ? new Set(options.regionKind)
      : new Set([options.regionKind]);
  return regions.filter((region) => {
    if (options.minRiskScore !== undefined && region.riskScore < options.minRiskScore) return false;
    if (prefixes?.length && !prefixes.some((prefix) => (region.path ?? region.file ?? '').startsWith(prefix))) return false;
    if (options.kinds?.length && !options.kinds.some((kind) => region.kinds.includes(kind))) return false;
    if (regionKinds && !regionKinds.has(region.kind as FrontierMergeMetricWorkRegionKind)) return false;
    return true;
  });
}

function createGitHotspotEdges(
  current: FrontierMergeMetricReport,
  previous: FrontierMergeMetricReport | undefined,
  options: FrontierMergeMetricHotspotQueryOptions
): FrontierMergeMetricHotspotQueryEdge[] {
  const previousByKey = new Map((previous?.cochangeEdges ?? []).map((edge) => [`${edge.left}\0${edge.right}`, edge]));
  return current.cochangeEdges
    .map((edge) => {
      const previousEdge = previousByKey.get(`${edge.left}\0${edge.right}`);
      const trend = edgeTrend(edge.commits, previousEdge?.commits ?? 0);
      return {
        leftKey: `file:${edge.left}`,
        rightKey: `file:${edge.right}`,
        leftLabel: edge.left,
        rightLabel: edge.right,
        source: 'git' as const,
        currentTouches: edge.commits,
        previousTouches: previousEdge?.commits ?? 0,
        trend,
        riskScore: Number((edge.score + (trend.direction === 'spiking' ? 3 : trend.direction === 'heating' ? 1.5 : 0)).toFixed(2))
      };
    })
    .sort((left, right) => right.riskScore - left.riskScore || left.leftKey.localeCompare(right.leftKey))
    .slice(0, positiveInteger(options.topEdges, positiveInteger(options.topCochanges, 50)));
}

function createSemanticHotspotEdges(
  current: FrontierMergeMetricCorrelatedWorkReport,
  previous: FrontierMergeMetricCorrelatedWorkReport | undefined,
  options: FrontierMergeMetricHotspotQueryOptions
): FrontierMergeMetricHotspotQueryEdge[] {
  const previousByKey = new Map((previous?.pairs ?? []).map((pair) => [pairKey(pair.leftKey, pair.rightKey), pair]));
  return current.pairs
    .map((pair) => {
      const previousPair = previousByKey.get(pairKey(pair.leftKey, pair.rightKey));
      const trend = edgeTrend(pair.touches, previousPair?.touches ?? 0);
      return {
        leftKey: pair.leftKey,
        rightKey: pair.rightKey,
        leftLabel: pair.leftLabel,
        rightLabel: pair.rightLabel,
        source: 'semantic-work' as const,
        currentTouches: pair.touches,
        previousTouches: previousPair?.touches ?? 0,
        trend,
        riskScore: Number((pair.pressureScore + (trend.direction === 'spiking' ? 3 : trend.direction === 'heating' ? 1.5 : 0)).toFixed(2))
      };
    })
    .sort((left, right) => right.riskScore - left.riskScore || left.leftKey.localeCompare(right.leftKey))
    .slice(0, positiveInteger(options.topEdges, positiveInteger(options.topPairs, 50)));
}

function edgeTrend(currentTouches: number, previousTouches: number): FrontierMergeMetricHotspotTrend {
  return trendForMetrics(
    emptyHotspotMetrics(currentTouches),
    previousTouches > 0 ? emptyHotspotMetrics(previousTouches) : undefined
  );
}

function emptyHotspotMetrics(touches: number): FrontierMergeMetricHotspotQueryMetrics {
  return {
    touches,
    commits: 0,
    tasks: 0,
    agents: 0,
    runs: 0,
    additions: 0,
    deletions: 0,
    failures: 0,
    conflictRate: 0,
    staleRate: 0,
    gateFailureRate: 0,
    humanNeededRate: 0,
    failureRate: 0,
    resolutionTouches: 0,
    cochangeDegree: 0,
    pressureScore: touches
  };
}

function pairKey(left: string, right: string): string {
  return left < right ? `${left}\0${right}` : `${right}\0${left}`;
}

function gitSuggestionsForHotspotRegions(
  regions: readonly FrontierMergeMetricHotspotQueryRegion[]
): FrontierMergeMetricWorkSuggestion[] {
  const suggestions: FrontierMergeMetricWorkSuggestion[] = [];
  for (const region of regions) {
    if (region.current.touches >= 3 || region.trend.direction === 'spiking') {
      suggestions.push({
        id: `split:${region.key}`,
        title: 'Split hot file surface',
        reason: `${region.label} is receiving repeated changes in the selected window.`,
        action: 'split-task',
        severity: region.riskScore >= 14 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Create narrower ownership regions or task prompts before assigning parallel work.'
      });
    }
    if (region.riskTags.includes('central')) {
      suggestions.push({
        id: `refactor:central:${region.key}`,
        title: 'Generate or shard central file',
        reason: `${region.label} is a central file under merge pressure.`,
        action: 'refactor',
        severity: region.riskScore >= 14 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Move declarations into owned files and generate the central registry or route table.'
      });
    }
    if (region.riskTags.includes('global-css')) {
      suggestions.push({
        id: `refactor:style:${region.key}`,
        title: 'Scope global style surface',
        reason: `${region.label} is a global style surface with collision risk.`,
        action: 'refactor',
        severity: region.riskScore >= 14 ? 'high' : 'medium',
        regionKeys: [region.key],
        taskHint: 'Prefer module, component, token, or layer-scoped style ownership.'
      });
    }
    if (region.current.resolutionTouches > 0 || region.current.conflictRate >= 0.1) {
      suggestions.push({
        id: `lease:${region.key}`,
        title: 'Lease observed merge hotspot',
        reason: `${region.label} appears in conflict or merge-resolution evidence.`,
        action: 'lease',
        severity: region.riskScore >= 14 ? 'high' : 'medium',
        regionKeys: [region.key],
        leaseKeys: [region.key],
        taskHint: 'Route one writer through this file or semantic region until the pressure drops.'
      });
    }
    if (region.current.resolutionTouches > 0) {
      suggestions.push({
        id: `gate:${region.key}`,
        title: 'Attach focused admission gate',
        reason: `${region.label} has observed merge-resolution evidence.`,
        action: 'gate',
        severity: 'medium',
        regionKeys: [region.key],
        taskHint: 'Require a focused proof for future changes touching this region.'
      });
    }
  }
  return dedupeSuggestions(suggestions)
    .sort((left, right) => severityRank(right.severity) - severityRank(left.severity) || left.id.localeCompare(right.id))
    .slice(0, 24);
}

interface FileStat {
  touches: number;
  commits: Set<string>;
  additions: number;
  deletions: number;
}

function collectFileStats(commits: readonly FrontierMergeMetricCommit[]): Map<string, FileStat> {
  const stats = new Map<string, FileStat>();
  for (const commit of commits) {
    for (const change of commit.files) {
      const path = normalizePath(change.path);
      const stat = stats.get(path) ?? { touches: 0, commits: new Set<string>(), additions: 0, deletions: 0 };
      stat.touches += 1;
      stat.commits.add(commit.hash);
      stat.additions += change.additions ?? 0;
      stat.deletions += change.deletions ?? 0;
      stats.set(path, stat);
    }
  }
  return stats;
}

function createHotspot(path: string, stat: FileStat): FrontierMergeMetricHotspot {
  const kinds = classifyPath(path);
  return {
    path,
    touches: stat.touches,
    commits: stat.commits.size,
    additions: stat.additions,
    deletions: stat.deletions,
    kinds,
    riskTags: riskTagsForPath(path, kinds)
  };
}

function createDirectoryHotspots(
  fileStats: Map<string, FileStat>,
  limit: number,
  totalFileTouches: number
): FrontierMergeMetricDirectoryHotspot[] {
  const dirs = new Map<string, number>();
  for (const [path, stat] of fileStats) {
    const dir = path.includes('/') ? path.split('/').slice(0, -1).join('/') : '.';
    dirs.set(dir, (dirs.get(dir) ?? 0) + stat.touches);
  }
  return [...dirs.entries()]
    .map(([directory, touches]) => ({
      directory,
      touches,
      share: ratio(touches, totalFileTouches)
    }))
    .sort((left, right) => right.touches - left.touches || left.directory.localeCompare(right.directory))
    .slice(0, limit);
}

function createCochangeEdges(commits: readonly FrontierMergeMetricCommit[], limit: number): FrontierMergeMetricCochangeEdge[] {
  const edges = new Map<string, { left: string; right: string; commits: number }>();
  for (const commit of commits) {
    const paths = uniqueSorted(commit.files.map((file) => normalizePath(file.path))).slice(0, 80);
    for (let leftIndex = 0; leftIndex < paths.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < paths.length; rightIndex += 1) {
        const left = paths[leftIndex]!;
        const right = paths[rightIndex]!;
        const key = `${left}\0${right}`;
        const edge = edges.get(key) ?? { left, right, commits: 0 };
        edge.commits += 1;
        edges.set(key, edge);
      }
    }
  }
  return [...edges.values()]
    .map((edge) => ({ ...edge, score: edge.commits * cochangeRiskMultiplier(edge.left, edge.right) }))
    .sort((left, right) => right.score - left.score || left.left.localeCompare(right.left))
    .slice(0, limit);
}

function createConflictPairs(commits: readonly FrontierMergeMetricCommit[], pairWindow: number): FrontierMergeMetricConflictPair[] {
  const pairs: FrontierMergeMetricConflictPair[] = [];
  for (let leftIndex = 0; leftIndex < commits.length; leftIndex += 1) {
    const left = commits[leftIndex]!;
    const leftPaths = new Set(left.files.map((file) => normalizePath(file.path)));
    for (let rightIndex = leftIndex + 1; rightIndex < Math.min(commits.length, leftIndex + 1 + pairWindow); rightIndex += 1) {
      const right = commits[rightIndex]!;
      const sharedPaths = uniqueSorted(right.files.map((file) => normalizePath(file.path)).filter((path) => leftPaths.has(path)));
      if (!sharedPaths.length) continue;
      const centralPaths = sharedPaths.filter((path) => classifyPath(path).includes('central'));
      const generatedPaths = sharedPaths.filter((path) => classifyPath(path).includes('generated'));
      const globalStylePaths = sharedPaths.filter((path) => classifyPath(path).includes('global-css'));
      const fixturePaths = sharedPaths.filter((path) => classifyPath(path).includes('fixture'));
      pairs.push({
        leftCommit: left.hash,
        rightCommit: right.hash,
        sharedPaths,
        centralPaths,
        generatedPaths,
        globalStylePaths,
        fixturePaths,
        riskScore: sharedPaths.length +
          centralPaths.length * 2 +
          generatedPaths.length +
          globalStylePaths.length * 2 +
          fixturePaths.length
      });
    }
  }
  return pairs.sort((left, right) => right.riskScore - left.riskScore);
}

function normalizeResolutionEvents(events: readonly FrontierMergeMetricResolutionEvent[]): FrontierMergeMetricResolutionEvent[] {
  return events
    .map((event) => ({
      ...event,
      paths: uniqueSorted(event.paths.map(normalizePath))
    }))
    .filter((event) => event.paths.length > 0)
    .sort((left, right) => right.paths.length - left.paths.length || left.id.localeCompare(right.id));
}

function createScores(input: {
  commitCount: number;
  fileStats: Map<string, FileStat>;
  totalFileTouches: number;
  directories: readonly FrontierMergeMetricDirectoryHotspot[];
  conflictPairs: readonly FrontierMergeMetricConflictPair[];
  pairCount: number;
  resolutionEvents: readonly FrontierMergeMetricResolutionEvent[];
  files: readonly FrontierMergeMetricFileSnapshot[];
}): FrontierMergeMetricScores {
  const shares = [...input.fileStats.values()].map((stat) => ratio(stat.touches, input.totalFileTouches));
  const hotspotConcentration = Number(shares.reduce((sumValue, share) => sumValue + share * share, 0).toFixed(4));
  const topShare = ratio(Math.max(0, ...[...input.fileStats.values()].map((stat) => stat.touches)), input.totalFileTouches);
  const centralTouches = touchesForKind(input.fileStats, 'central');
  const generatedTouches = touchesForKind(input.fileStats, 'generated');
  const globalCssTouches = touchesForKind(input.fileStats, 'global-css');
  const fixtureTouches = touchesForKind(input.fileStats, 'fixture');
  const centralCollisionRate = ratio(input.conflictPairs.filter((pair) => pair.centralPaths.length > 0).length, input.pairCount);
  const resolutionPaths = input.resolutionEvents.flatMap((event) => event.paths);
  const resolutionPathCount = uniqueSorted(resolutionPaths).length;
  const resolutionCentralPathCount = uniqueSorted(resolutionPaths.filter((path) => classifyPath(path).includes('central'))).length;
  const ownershipDispersion = Number((1 - (input.directories[0]?.share ?? 0)).toFixed(4));
  const mergeResolutionEventRate = ratio(input.resolutionEvents.length, input.commitCount);
  const mergeResolutionCentralShare = ratio(resolutionCentralPathCount, resolutionPathCount);
  const risk = (
    topShare * 22 +
    ratio(centralTouches, input.totalFileTouches) * 18 +
    ratio(generatedTouches, input.totalFileTouches) * 14 +
    ratio(globalCssTouches, input.totalFileTouches) * 14 +
    ratio(fixtureTouches, input.totalFileTouches) * 10 +
    ratio(input.conflictPairs.length, input.pairCount) * 20 +
    centralCollisionRate * 24 +
    mergeResolutionEventRate * 10 +
    mergeResolutionCentralShare * 8
  );
  return {
    hotspotConcentration,
    hotspotTopShare: topShare,
    directoryConcentration: Number((input.directories[0]?.share ?? 0).toFixed(4)),
    counterfactualCollisionRate: ratio(input.conflictPairs.length, input.pairCount),
    centralCollisionRate,
    mergeResolutionEventRate,
    mergeResolutionPathShare: ratio(resolutionPathCount, input.fileStats.size),
    mergeResolutionCentralShare,
    generatedChurnShare: ratio(generatedTouches, input.totalFileTouches),
    globalCssShare: ratio(globalCssTouches, input.totalFileTouches),
    fixtureChurnShare: ratio(fixtureTouches, input.totalFileTouches),
    ownershipDispersion,
    parallelismScore: clamp(Math.round(100 - risk), 0, 100)
  };
}

function recommendInterventions(
  metrics: FrontierMergeMetricScores,
  hotspots: readonly FrontierMergeMetricHotspot[],
  conflictPairs: readonly FrontierMergeMetricConflictPair[]
): FrontierMergeMetricIntervention[] {
  const interventions: FrontierMergeMetricIntervention[] = [];
  if (metrics.hotspotTopShare >= 0.08 || metrics.hotspotConcentration >= 0.03) {
    interventions.push({
      id: 'split-hot-files',
      title: 'Split hot files into owned regions',
      reason: `The top touched file accounts for ${(metrics.hotspotTopShare * 100).toFixed(1)}% of file touches.`,
      expectedEffect: 'Reduce same-file counterfactual collisions and make semantic ownership narrower.',
      severity: metrics.hotspotTopShare >= 0.15 ? 'high' : 'medium'
    });
  }
  if (metrics.centralCollisionRate >= 0.02 || hotspots.some((hotspot) => hotspot.kinds.includes('central'))) {
    interventions.push({
      id: 'generate-central-indexes',
      title: 'Generate central indexes and registries',
      reason: 'Central route/config/index files appear in hot spots or counterfactual collisions.',
      expectedEffect: 'Move repeated edits out of hand-merged files and into feature-owned declarations.',
      severity: metrics.centralCollisionRate >= 0.05 ? 'high' : 'medium'
    });
  }
  if (metrics.globalCssShare >= 0.03 || conflictPairs.some((pair) => pair.globalStylePaths.length > 0)) {
    interventions.push({
      id: 'scope-style-surfaces',
      title: 'Scope global style surfaces',
      reason: `Global CSS accounts for ${(metrics.globalCssShare * 100).toFixed(1)}% of file touches or appears in collisions.`,
      expectedEffect: 'Turn ambient cascade conflicts into component, module, or token-scoped changes.',
      severity: metrics.globalCssShare >= 0.08 ? 'high' : 'medium'
    });
  }
  if (metrics.generatedChurnShare >= 0.03) {
    interventions.push({
      id: 'remove-generated-review-surfaces',
      title: 'Keep generated outputs out of review',
      reason: `Generated/lock/snapshot-like files account for ${(metrics.generatedChurnShare * 100).toFixed(1)}% of file touches.`,
      expectedEffect: 'Treat generated files as reproducible evidence instead of merge surfaces.',
      severity: metrics.generatedChurnShare >= 0.1 ? 'high' : 'medium'
    });
  }
  if (metrics.fixtureChurnShare >= 0.03) {
    interventions.push({
      id: 'shrink-fixture-blast-radius',
      title: 'Shrink fixture and snapshot blast radius',
      reason: `Fixture/snapshot paths account for ${(metrics.fixtureChurnShare * 100).toFixed(1)}% of file touches.`,
      expectedEffect: 'Replace huge snapshots with focused fixtures tied to semantic regions.',
      severity: 'medium'
    });
  }
  if (metrics.mergeResolutionEventRate > 0) {
    interventions.push({
      id: 'inspect-merge-resolution-hotspots',
      title: 'Inspect actual merge-resolution hot spots',
      reason: `Merge-resolution signals appear in ${(metrics.mergeResolutionEventRate * 100).toFixed(1)}% of sampled commits.`,
      expectedEffect: 'Use observed resolved merge paths to tune leases, ownership regions, and task routing.',
      severity: metrics.mergeResolutionCentralShare >= 0.25 ? 'high' : 'medium'
    });
  }
  if (metrics.directoryConcentration >= 0.45) {
    interventions.push({
      id: 'rebalance-directory-ownership',
      title: 'Rebalance feature/package ownership',
      reason: `The hottest directory accounts for ${(metrics.directoryConcentration * 100).toFixed(1)}% of file touches.`,
      expectedEffect: 'Create clearer package or feature lanes for parallel workers.',
      severity: 'medium'
    });
  }
  return interventions;
}

function renderSingleMarkdown(report: FrontierMergeMetricReport): string {
  return [
    `# Merge Metrics: ${report.repository}`,
    '',
    `- head: ${report.head ?? 'unknown'}`,
    `- commits sampled: ${report.commitCount}`,
    `- changed files: ${report.changedFileCount}`,
    `- counterfactual pair window: ${report.evidence.pairWindow}`,
    `- parallelism score: ${report.metrics.parallelismScore}/100`,
    '',
    '## Scores',
    '',
    '| Metric | Value |',
    '| --- | ---: |',
    `| Counterfactual collision rate | ${(report.metrics.counterfactualCollisionRate * 100).toFixed(1)}% |`,
    `| Central collision rate | ${(report.metrics.centralCollisionRate * 100).toFixed(1)}% |`,
    `| Observed merge-resolution event rate | ${(report.metrics.mergeResolutionEventRate * 100).toFixed(1)}% |`,
    `| Merge-resolution path share | ${(report.metrics.mergeResolutionPathShare * 100).toFixed(1)}% |`,
    `| Merge-resolution central share | ${(report.metrics.mergeResolutionCentralShare * 100).toFixed(1)}% |`,
    `| Top file touch share | ${(report.metrics.hotspotTopShare * 100).toFixed(1)}% |`,
    `| Generated churn share | ${(report.metrics.generatedChurnShare * 100).toFixed(1)}% |`,
    `| Global CSS share | ${(report.metrics.globalCssShare * 100).toFixed(1)}% |`,
    `| Fixture churn share | ${(report.metrics.fixtureChurnShare * 100).toFixed(1)}% |`,
    '',
    '## Observed Merge-Resolution Signals',
    '',
    ...(report.resolutionEvents.length
      ? [
          '| Event | Paths | Evidence |',
          '| --- | ---: | --- |',
          ...report.resolutionEvents.slice(0, 10).map((event) => `| \`${event.commitHash ?? event.id}\` | ${event.paths.length} | ${event.evidence ?? event.kind} |`)
        ]
      : ['No observed merge-resolution signal was captured in this sample.']),
    '',
    '## Hot Files',
    '',
    '| File | Touches | Tags |',
    '| --- | ---: | --- |',
    ...report.hotspots.slice(0, 10).map((row) => `| \`${row.path}\` | ${row.touches} | ${row.riskTags.join(', ') || row.kinds.join(', ')} |`),
    '',
    '## Recommendations',
    '',
    ...(report.interventions.length
      ? report.interventions.map((item) => `- **${item.title}** (${item.severity}): ${item.reason} ${item.expectedEffect}`)
      : ['- No high-signal repo-shape intervention was triggered by this sample.'])
  ].join('\n');
}

function renderCorpusMarkdown(report: FrontierMergeMetricCorpusReport): string {
  return [
    '# Merge Metrics Corpus Report',
    '',
    `- repositories: ${report.summary.repositoryCount}`,
    `- median parallelism score: ${report.summary.medianParallelismScore}/100`,
    `- median collision rate: ${(report.summary.medianCollisionRate * 100).toFixed(1)}%`,
    `- median merge-resolution event rate: ${(report.summary.medianMergeResolutionEventRate * 100).toFixed(1)}%`,
    `- median top-file share: ${(report.summary.medianHotspotTopShare * 100).toFixed(1)}%`,
    '',
    '## Repository Summary',
    '',
    '| Repository | Score | Collision | Resolution Events | Top File Share | Top Recommendation |',
    '| --- | ---: | ---: | ---: | ---: | --- |',
    ...report.repositories.map((repo) => `| ${repo.repository} | ${repo.metrics.parallelismScore} | ${(repo.metrics.counterfactualCollisionRate * 100).toFixed(1)}% | ${(repo.metrics.mergeResolutionEventRate * 100).toFixed(1)}% | ${(repo.metrics.hotspotTopShare * 100).toFixed(1)}% | ${repo.interventions[0]?.title ?? 'None'} |`),
    '',
    '## Common Interventions',
    '',
    ...report.summary.topInterventions.map((item) => `- ${item.id}: ${item.count}/${report.summary.repositoryCount}`)
  ].join('\n');
}

function touchesForKind(fileStats: Map<string, FileStat>, kind: FrontierMergeMetricPathKind): number {
  let touches = 0;
  for (const [path, stat] of fileStats) {
    if (classifyPath(path).includes(kind)) touches += stat.touches;
  }
  return touches;
}

function riskTagsForPath(path: string, kinds: readonly FrontierMergeMetricPathKind[]): string[] {
  const tags: string[] = [];
  if (kinds.includes('central')) tags.push('central');
  if (kinds.includes('global-css')) tags.push('global-css');
  if (kinds.includes('generated')) tags.push('generated');
  if (kinds.includes('fixture')) tags.push('fixture');
  if (/barrel|index\.[cm]?[jt]sx?$/.test(path)) tags.push('barrel');
  return uniqueSorted(tags);
}

function cochangeRiskMultiplier(left: string, right: string): number {
  const kinds = new Set([...classifyPath(left), ...classifyPath(right)]);
  let multiplier = 1;
  if (kinds.has('central')) multiplier += 1.5;
  if (kinds.has('global-css')) multiplier += 1;
  if (kinds.has('generated')) multiplier += 0.5;
  return multiplier;
}

function countCommitPairs(commitCount: number, pairWindow: number): number {
  let count = 0;
  for (let index = 0; index < commitCount; index += 1) {
    count += Math.max(0, Math.min(commitCount, index + 1 + pairWindow) - index - 1);
  }
  return count;
}

function isSourcePath(path: string): boolean {
  return /\.(m?[jt]sx?|tsx|jsx|vue|svelte|astro)$/.test(path) && !isTestPath(path);
}

function isHtmlPath(path: string): boolean {
  return /\.(html|htm)$/.test(path);
}

function isStylePath(path: string): boolean {
  return /\.(css|scss|sass|less)$/.test(path);
}

function isScopedCssPath(path: string): boolean {
  return /\.module\.(css|scss|sass|less)$/.test(path) || /\/(components|views|pages)\//.test(path);
}

function isTestPath(path: string): boolean {
  return /(^|\/)(__tests__|test|tests|spec|e2e|cypress|playwright)(\/|$)|\.(test|spec)\.[cm]?[jt]sx?$/.test(path);
}

function isFixturePath(path: string): boolean {
  return /(^|\/)(__snapshots__|fixtures?|testdata|snapshots?)(\/|$)|\.(snap|snapshot)$/.test(path);
}

function isDocsPath(path: string): boolean {
  return /(^|\/)(docs?|website)(\/|$)|\.(md|mdx|rst)$/.test(path);
}

function isConfigPath(path: string): boolean {
  const basename = path.split('/').at(-1) ?? path;
  return /(^|\.)config\.[cm]?[jt]s$|^(package|tsconfig|vite\.config|next\.config|rollup\.config|webpack\.config|eslint\.config|biome)\b/.test(basename);
}

function isCentralPath(path: string): boolean {
  const basename = path.split('/').at(-1) ?? path;
  return /^(index|routes?|router|registry|schema|schemas|manifest|config|constants)\.[cm]?[jt]sx?$/.test(basename) ||
    /(^|\/)(routes?|router|registry|schemas?|manifests?|config)\/index\.[cm]?[jt]sx?$/.test(path);
}

function isGeneratedPath(path: string): boolean {
  return /(^|\/)(dist|build|generated|coverage|out|\.next|\.turbo)(\/|$)|(^|\/).*\.generated\./.test(path) || isLockfile(path.split('/').at(-1) ?? path);
}

function isLockfile(basename: string): boolean {
  return ['package-lock.json', 'npm-shrinkwrap.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb'].includes(basename);
}

function normalizePath(path: string): string {
  return path.replaceAll('\\', '/').replace(/^\.\//, '');
}

function uniqueSorted(values: readonly string[]): string[] {
  return [...new Set(values)].sort();
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function ratio(value: number, total: number): number {
  return total > 0 ? Number((value / total).toFixed(4)) : 0;
}

function median(values: readonly number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Number((((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2).toFixed(4))
    : sorted[middle] ?? 0;
}

function positiveInteger(value: number | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
