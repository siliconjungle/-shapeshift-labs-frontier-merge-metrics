# @shapeshift-labs/frontier-merge-metrics

Repo-shape and merge-conflict risk metrics for Git, Loom, and Frontier swarm workflows.

`frontier-merge-metrics` measures the project shapes that create merge and review bottlenecks before semantic merge has to rescue them. It can run as a standalone CLI over a Git checkout, or as a library over commit/change records produced by Loom, Frontier Swarm, CI, or another repository analytics pipeline.

- npm: [`@shapeshift-labs/frontier-merge-metrics`](https://www.npmjs.com/package/@shapeshift-labs/frontier-merge-metrics)
- source: [`siliconjungle/-shapeshift-labs-frontier-merge-metrics`](https://github.com/siliconjungle/-shapeshift-labs-frontier-merge-metrics)
- license: MIT

## What It Measures

The package turns Git history into a source-free evidence object:

- hot files and hot directories
- same-file counterfactual collision risk between nearby commits
- observed merge-resolution signals from merge commits
- central file collisions for route tables, registries, config, barrels, and schemas
- generated, lockfile, fixture, and snapshot churn
- global CSS versus scoped CSS/module surfaces
- co-change edges that reveal hidden coupling
- recommended repo-shape interventions

The goal is not to replace semantic merge. The goal is to reduce how often semantic merge is needed by making project architecture friendlier to parallel work.

## CLI

```sh
npm exec --package @shapeshift-labs/frontier-merge-metrics -- frontier-merge-metrics \
  --repo . \
  --max-commits 200 \
  --max-file-snapshots 500 \
  --pair-window 20 \
  --out reports/merge-metrics.json \
  --report reports/merge-metrics.md
```

Analyze a corpus:

```sh
frontier-merge-metrics \
  --repo /tmp/react \
  --repo /tmp/vite \
  --repo /tmp/prettier \
  --out reports/corpus.json \
  --report reports/corpus.md
```

## Library API

```ts
import { analyzeRepoShape } from '@shapeshift-labs/frontier-merge-metrics';

const report = analyzeRepoShape({
  repository: 'example',
  commits: [
    {
      hash: 'a1',
      files: [{ path: 'src/routes.ts', additions: 3, deletions: 1 }]
    },
    {
      hash: 'b2',
      files: [{ path: 'src/routes.ts', additions: 2, deletions: 0 }]
    }
  ]
});
```

Node Git collector:

```ts
import { analyzeGitRepository } from '@shapeshift-labs/frontier-merge-metrics/node';

const report = analyzeGitRepository('/path/to/repo', {
  maxCommits: 300,
  maxFileSnapshots: 500,
  pairWindow: 25
});
```

For queue-time scans, keep `maxCommits` and `maxFileSnapshots` small. For scheduled repo-shape reports, increase them and keep the generated JSON evidence.

## Report Semantics

`counterfactualCollisionRate` asks: if nearby commits had been developed as parallel branches, how often would they have touched at least one same file?

`centralCollisionRate` narrows that to likely coordination bottlenecks such as `routes.ts`, `router.ts`, `registry.ts`, `schema.ts`, `config.ts`, and `index.ts`.

`mergeResolutionEventRate` is different. It is based on observed merge commits where the merge result differs from every parent on the same path. This is evidence of integration pressure, but not proof that a platform PR conflict happened.

`parallelismScore` is a heuristic 0-100 score. Higher means the observed history is more likely to support independent work. It is intentionally conservative: it highlights risks to investigate, not proof that a repo will or will not merge automatically.

## Loom And Swarm Integration

Loom and Frontier Swarm can feed this package directly from run logs, queue manifests, changed-path indexes, semantic regions, or Git workspaces:

- before a swarm run, use repo-shape metrics to find hot ownership lanes
- during a run, compare actual collisions against predicted hot spots
- after a run, use interventions to split central files, scope CSS, shrink fixtures, or move generated outputs out of review
- attach run, job, lane, and region metadata in your own input records when correlating reports with swarm outcomes

The root API is structural and does not require Git. The Node subpath and CLI are convenience collectors for ordinary repositories.

## Evidence

This repo includes a bounded public-repository evidence pass under `evidence/`:

- `public-js-ts-corpus-2026-06-29.json`
- `public-js-ts-corpus-2026-06-29.md`
- `public-js-ts-trends-2026-06-29.md`

Those reports sample recent history from Astro, Hono, Prettier, Svelte, and Vite to show the metrics on real projects.
