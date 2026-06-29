# Public JS/TS Merge Metrics Trends

Generated: 2026-06-29

## Method

This pass used `@shapeshift-labs/frontier-merge-metrics` against five public JavaScript/TypeScript-heavy repositories:

| Repository | Sample | Pair Window | File Snapshots |
| --- | ---: | ---: | ---: |
| https://github.com/withastro/astro | 96 commits | 20 nearby commits | 50 files |
| https://github.com/honojs/hono | 100 commits | 20 nearby commits | 50 files |
| https://github.com/prettier/prettier | 98 commits | 20 nearby commits | 50 files |
| https://github.com/sveltejs/svelte | 100 commits | 20 nearby commits | 50 files |
| https://github.com/vitejs/vite | 100 commits | 20 nearby commits | 50 files |

The collision numbers are counterfactual: they ask how often nearby commits touched at least one same file, not how often Git or GitHub reported a real merge conflict. That makes the metric useful for finding likely coordination pressure, but it is not a direct measurement of PR conflict rates or human review time.

## Summary

| Repository | Parallelism Score | Counterfactual Collision | Observed Resolution Events | Top File Share | Main Intervention |
| --- | ---: | ---: | ---: | ---: | --- |
| Astro | 93 | 12.3% | 2.1% | 3.0% | Keep generated outputs out of review |
| Hono | 94 | 8.3% | 0.0% | 12.0% | Split hot files into owned regions |
| Prettier | 91 | 22.2% | 1.0% | 7.2% | Keep generated outputs out of review |
| Svelte | 96 | 11.8% | 0.0% | 3.5% | None |
| Vite | 95 | 8.8% | 0.0% | 3.8% | Generate central indexes and registries |

Corpus medians:

| Metric | Value |
| --- | ---: |
| Parallelism score | 94/100 |
| Counterfactual collision rate | 11.8% |
| Observed merge-resolution event rate | 0.0% |
| Top-file share | 3.8% |
| Central-file collision rate | 0.2% |

## Trends

1. Same-file pressure is real but not catastrophic.

The median counterfactual collision rate was 11.8%. That means roughly one in eight to nine nearby commit pairs touched at least one same file in this sample. A semantic merge system should not expect text conflicts everywhere, but it should expect enough overlap that routing, admission, and evidence matter.

2. Hotspots explain more review drag than language syntax alone.

Hono's top file share was 12.0%, driven by `package.json`. Prettier showed repeated package and lockfile churn and the highest same-file pair pressure in this sample. Vite had `packages/vite/src/node/config.ts` as a central/config/source hotspot. These are repo-shape problems: central manifests, central config, and release files create repeat touches even when feature work is otherwise independent.

3. Generated and lockfile surfaces are common auto-merge drag.

Generated or lockfile churn triggered recommendations in Astro, Prettier, and Vite. The pattern is clear: generated outputs should be reproduced by gates or package-manager commands, not treated as first-class merge surfaces when many agents work in parallel.

4. Fixture-heavy repositories need narrower evidence lanes.

Astro and Prettier both crossed the fixture-churn threshold. Fixture edits are useful evidence, but large fixture surfaces can make otherwise narrow behavior changes look broad. The likely fix is fixture ownership, focused fixture gates, and fixture diff summarization.

5. Central-file pressure is uneven.

Vite had the strongest central-file signal in this sample because config/router-like source files appeared in hotspots and same-file pair checks. Svelte and Prettier had low central-file collision despite non-trivial overall collision pressure, which suggests their recent overlap came from package/docs/fixtures rather than one shared source choke point.

6. Observed merge-resolution signals are rarer than same-file pressure.

Astro and Prettier had merge-commit resolution signals in this shallow recent sample; Hono, Svelte, and Vite did not. This does not mean those projects had no PR conflicts. It means the Git-only collector only found merge commits where the merge result differed from every parent on the same path. Direct PR conflict history still needs a platform adapter.

## Practical Recommendations

For Loom/swarm usage, this package should run in two modes:

| Mode | Purpose | Suggested Bounds |
| --- | --- | --- |
| Queue refill scan | Cheap signal for task routing and ownership pressure | 50-100 commits, 25-100 file snapshots, focused paths |
| Scheduled repo-shape report | Deeper trend report for humans and coordinator policy | 250-1000 commits, larger file snapshots, full repo |

The most useful downstream actions are:

| Finding | Action |
| --- | --- |
| Hot central file | Split into feature-owned modules or generate the registry from declarations. |
| Generated/lockfile churn | Treat generated output as evidence and regenerate after admission. |
| Fixture churn | Assign fixture ownership and use focused fixture gates. |
| High top-file share | Create semantic leases around the hot region, not only around the file. |
| High same-file pair rate | Route fewer parallel tasks through that surface until ownership boundaries improve. |
| Observed merge-resolution path | Prioritize those paths for semantic leases and follow-up PR-platform telemetry. |

## Limitations

This pass used recent shallow public histories. It does not measure semantic correctness, human review time, or pull-request branch topology. The counterfactual collision rate is a likely-pressure metric; observed merge-resolution events are separate Git merge-commit signals. Direct PR conflict telemetry should come from a future GitHub/GitLab adapter.
