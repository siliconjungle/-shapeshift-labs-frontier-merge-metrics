# Merge Metrics: https://github.com/honojs/hono

- head: 97c6fe1f12298c715eb7b2da65b4b6e0d81682bb
- commits sampled: 100
- changed files: 106
- counterfactual pair window: 20
- parallelism score: 94/100

## Scores

| Metric | Value |
| --- | ---: |
| Counterfactual collision rate | 8.3% |
| Central collision rate | 0.2% |
| Observed merge-resolution event rate | 0.0% |
| Merge-resolution path share | 0.0% |
| Merge-resolution central share | 0.0% |
| Top file touch share | 12.0% |
| Generated churn share | 0.5% |
| Global CSS share | 0.0% |
| Fixture churn share | 0.0% |

## Observed Merge-Resolution Signals

No observed merge-resolution signal was captured in this sample.

## Hot Files

| File | Touches | Tags |
| --- | ---: | --- |
| `package.json` | 26 | config |
| `src/jsx/index.test.tsx` | 6 | test |
| `src/jsx/base.ts` | 5 | source |
| `src/utils/ipaddr.ts` | 5 | source |
| `bun.lock` | 4 | other |
| `src/adapter/aws-lambda/handler.test.ts` | 4 | test |
| `src/adapter/aws-lambda/handler.ts` | 4 | source |
| `src/middleware/cache/index.test.ts` | 4 | test |
| `src/utils/cookie.test.ts` | 4 | test |
| `src/utils/cookie.ts` | 4 | source |

## Recommendations

- **Split hot files into owned regions** (medium): The top touched file accounts for 12.0% of file touches. Reduce same-file counterfactual collisions and make semantic ownership narrower.
