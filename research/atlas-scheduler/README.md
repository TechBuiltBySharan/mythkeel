# Atlas native scheduler study — 2026-12-30

Pure due-webhook ID selection, based on Atlas main `355bdee`, as a possible Blood acceleration point. This is a disposable synthetic selector, not a production Atlas implementation.

A pinned Blood 0.0.26 release build passed check and lint with zero errors; the Blood and TypeScript selectors agreed on all 21 equivalence fixtures, including 10,000 jobs, insertion ordering, duplicates represented by distinct IDs, due-time boundaries and terminal states. All timing samples returned the expected selected IDs.

## Median elapsed milliseconds (25 sequential samples)

| Jobs | Warm Node (existing objects) | Warm Node (JSON roundtrip) | Cold Blood CLI | Cold Node CLI |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 0.019 | 0.069 | 7.94 | 227.16 |
| 1,000 | 0.038 | 0.542 | 4.32 | 133.46 |
| 10,000 | 0.431 | 8.233 | 8.86 | 156.32 |

The cold samples include process startup, input/output and JSON. The warm Node object selector includes output serialization, and more closely resembles Atlas's existing long-lived process. A separate native process is not a worthwhile replacement for this hot-path selector, even though Blood's standalone startup is much faster in this experiment. We will retain the Node implementation, profile actual Atlas first, and consider native components only when the full workload justifies them. No Atlas code changed.

Single Linux cloud host (AMD EPYC 7763 reported), Node 24.24.0 and Blood 0.0.26. Repeated samples alternate execution order; these measurements do not cover persistent Blood workers, real webhook delivery, concurrency control, crypto/TLS, memory, other operating systems or full Atlas. The `contract.md` integration checklist is proposed, not verified by this study.

## Reproduction

Use pinned Blood 0.0.26 and Node 24.24.0. In `atlas-selector/`, run the pinned compiler's check, lint, and release build; then use the resulting absolute executable path in this directory:

```sh
node parity.mjs /absolute/atlas-due
node timing.mjs /absolute/atlas-due
```

See [contract](contract.md), [timing summary and environment](timing.json), and the included source. No live provider calls or credentials required.
