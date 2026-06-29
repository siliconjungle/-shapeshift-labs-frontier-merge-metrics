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

export function renderRepoShapeMarkdown(report: FrontierMergeMetricReport | FrontierMergeMetricCorpusReport): string {
  return report.kind === 'frontier.mergeMetrics.corpusReport'
    ? renderCorpusMarkdown(report)
    : renderSingleMarkdown(report);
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
