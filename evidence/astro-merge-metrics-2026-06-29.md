# Merge Metrics: https://github.com/withastro/astro

- head: e37dfe2a7623acd364d7e3556ecc9b31e3e45520
- commits sampled: 96
- changed files: 395
- counterfactual pair window: 20
- parallelism score: 93/100

## Scores

| Metric | Value |
| --- | ---: |
| Counterfactual collision rate | 12.3% |
| Central collision rate | 0.8% |
| Observed merge-resolution event rate | 2.1% |
| Merge-resolution path share | 2.5% |
| Merge-resolution central share | 20.0% |
| Top file touch share | 3.0% |
| Generated churn share | 4.2% |
| Global CSS share | 0.0% |
| Fixture churn share | 8.4% |

## Observed Merge-Resolution Signals

| Event | Paths | Evidence |
| --- | ---: | --- |
| `f5e0aaeea2fa07a99575be62ff66fb6a1ac8e30b` | 9 | Merge result differs from every parent on these paths; this is an observed integration signal, not proof of a text conflict. |
| `65eb6c1d4167036a5972ae07564ee16902197080` | 2 | Merge result differs from every parent on these paths; this is an observed integration signal, not proof of a text conflict. |

## Hot Files

| File | Touches | Tags |
| --- | ---: | --- |
| `pnpm-lock.yaml` | 24 | generated |
| `packages/astro/package.json` | 14 | config |
| `examples/advanced-routing/package.json` | 9 | config |
| `examples/blog/package.json` | 9 | config |
| `examples/container-with-vitest/package.json` | 9 | config |
| `examples/framework-alpine/package.json` | 9 | config |
| `examples/framework-multiple/package.json` | 9 | config |
| `examples/framework-preact/package.json` | 9 | config |
| `examples/framework-react/package.json` | 9 | config |
| `examples/framework-solid/package.json` | 9 | config |

## Recommendations

- **Keep generated outputs out of review** (medium): Generated/lock/snapshot-like files account for 4.2% of file touches. Treat generated files as reproducible evidence instead of merge surfaces.
- **Shrink fixture and snapshot blast radius** (medium): Fixture/snapshot paths account for 8.4% of file touches. Replace huge snapshots with focused fixtures tied to semantic regions.
- **Inspect actual merge-resolution hot spots** (medium): Merge-resolution signals appear in 2.1% of sampled commits. Use observed resolved merge paths to tune leases, ownership regions, and task routing.
