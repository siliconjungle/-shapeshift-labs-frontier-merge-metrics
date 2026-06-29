# Merge Metrics: https://github.com/prettier/prettier

- head: 440b36c03cc2463acdc90b277bb90609fc366db4
- commits sampled: 98
- changed files: 353
- counterfactual pair window: 20
- parallelism score: 91/100

## Scores

| Metric | Value |
| --- | ---: |
| Counterfactual collision rate | 22.2% |
| Central collision rate | 0.0% |
| Observed merge-resolution event rate | 1.0% |
| Merge-resolution path share | 0.9% |
| Merge-resolution central share | 0.0% |
| Top file touch share | 7.2% |
| Generated churn share | 12.3% |
| Global CSS share | 0.2% |
| Fixture churn share | 13.6% |

## Observed Merge-Resolution Signals

| Event | Paths | Evidence |
| --- | ---: | --- |
| `afeb915b53f9715d051b7fc7204821b0a27ea920` | 3 | Merge result differs from every parent on these paths; this is an observed integration signal, not proof of a text conflict. |

## Hot Files

| File | Touches | Tags |
| --- | ---: | --- |
| `package.json` | 38 | config |
| `yarn.lock` | 38 | generated |
| `eslint.config.js` | 10 | config, source |
| `website/yarn.lock` | 10 | generated |
| `website/package.json` | 7 | config, docs |
| `changelog_unreleased/flow/19022.md` | 4 | docs |
| `scripts/build/packages/prettier.js` | 4 | generated |
| `.github/ISSUE_TEMPLATE/formatting.md` | 3 | docs |
| `.github/ISSUE_TEMPLATE/integration.md` | 3 | docs |
| `.github/renovate.json5` | 3 | other |

## Recommendations

- **Keep generated outputs out of review** (high): Generated/lock/snapshot-like files account for 12.3% of file touches. Treat generated files as reproducible evidence instead of merge surfaces.
- **Shrink fixture and snapshot blast radius** (medium): Fixture/snapshot paths account for 13.6% of file touches. Replace huge snapshots with focused fixtures tied to semantic regions.
- **Inspect actual merge-resolution hot spots** (medium): Merge-resolution signals appear in 1.0% of sampled commits. Use observed resolved merge paths to tune leases, ownership regions, and task routing.
