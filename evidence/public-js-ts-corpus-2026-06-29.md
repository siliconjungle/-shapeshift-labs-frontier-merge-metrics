# Merge Metrics Corpus Report

- repositories: 5
- median parallelism score: 94/100
- median collision rate: 11.8%
- median merge-resolution event rate: 0.0%
- median top-file share: 3.8%

## Repository Summary

| Repository | Score | Collision | Resolution Events | Top File Share | Top Recommendation |
| --- | ---: | ---: | ---: | ---: | --- |
| https://github.com/withastro/astro | 93 | 12.3% | 2.1% | 3.0% | Keep generated outputs out of review |
| https://github.com/honojs/hono | 94 | 8.3% | 0.0% | 12.0% | Split hot files into owned regions |
| https://github.com/prettier/prettier | 91 | 22.2% | 1.0% | 7.2% | Keep generated outputs out of review |
| https://github.com/sveltejs/svelte | 96 | 11.8% | 0.0% | 3.5% | None |
| https://github.com/vitejs/vite | 95 | 8.8% | 0.0% | 3.8% | Generate central indexes and registries |

## Common Interventions

- remove-generated-review-surfaces: 3/5
- inspect-merge-resolution-hotspots: 2/5
- shrink-fixture-blast-radius: 2/5
- generate-central-indexes: 1/5
- split-hot-files: 1/5
