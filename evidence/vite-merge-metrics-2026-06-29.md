# Merge Metrics: https://github.com/vitejs/vite

- head: 869e8ead2eab03190435855ac39aa63de3d05526
- commits sampled: 100
- changed files: 275
- counterfactual pair window: 20
- parallelism score: 95/100

## Scores

| Metric | Value |
| --- | ---: |
| Counterfactual collision rate | 8.8% |
| Central collision rate | 2.2% |
| Observed merge-resolution event rate | 0.0% |
| Merge-resolution path share | 0.0% |
| Merge-resolution central share | 0.0% |
| Top file touch share | 3.8% |
| Generated churn share | 4.0% |
| Global CSS share | 0.8% |
| Fixture churn share | 0.9% |

## Observed Merge-Resolution Signals

No observed merge-resolution signal was captured in this sample.

## Hot Files

| File | Touches | Tags |
| --- | ---: | --- |
| `packages/vite/package.json` | 20 | config |
| `pnpm-lock.yaml` | 18 | generated |
| `packages/vite/src/node/config.ts` | 10 | central |
| `package.json` | 8 | config |
| `packages/plugin-legacy/package.json` | 8 | config |
| `packages/vite/src/node/server/index.ts` | 7 | barrel, central |
| `docs/package.json` | 6 | config, docs |
| `packages/create-vite/package.json` | 6 | config |
| `packages/create-vite/template-react-ts/package.json` | 6 | config |
| `packages/create-vite/template-react/package.json` | 6 | config |

## Recommendations

- **Generate central indexes and registries** (medium): Central route/config/index files appear in hot spots or counterfactual collisions. Move repeated edits out of hand-merged files and into feature-owned declarations.
- **Keep generated outputs out of review** (medium): Generated/lock/snapshot-like files account for 4.0% of file touches. Treat generated files as reproducible evidence instead of merge surfaces.
