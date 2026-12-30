# Mythkeel

**The open-source QA universe by [BuiltBySharan](https://www.builtbysharan.com/).**

*Test the build you're about to ship.*

[Explore the Mythkeel website and engineering field notes](https://mythkeel.vercel.app/).

Mythkeel brings together three independent developer tools for deterministic, local-first quality assurance: a test runner, a browser driver, and a stateful external-service simulator. Use each independently, or combine them as the ecosystem grows.

## The universe

| Project | What it does | Status |
| --- | --- | --- |
| **[GhostRun](https://github.com/TechBuiltBySharan/ghostrun)** | Orchestrates browser, API and load tests; captures evidence; integrates with CI and AI agents via MCP. | Existing Node.js CLI; experimental Blood-native runner |
| **[Wisphelm](https://github.com/TechBuiltBySharan/ghostrun/tree/experiment/wisphelm-blood/experiments/wisphelm-blood)** | A lightweight native browser controller using the Chrome DevTools Protocol (CDP). It drives Chromium, not a new browser rendering engine. | Experimental, Blood-native; verified Linux x86-64 local fixtures |
| **[Atlas](https://github.com/TechBuiltBySharan/atlas)** | Simulates external provider APIs, virtual time, payment state, delayed or duplicate webhooks, and service failures. | Independent Node.js/TypeScript project; Blood selector studied; Node implementation retained |

```mermaid
flowchart LR
  G[GhostRun] --> D[Playwright or Wisphelm]
  D --> A[Application under test]
  G -->|API tests| A
  A -. external dependencies .-> S[Atlas simulator]
  S -. state and events .-> A
  G --> R[JSON / JUnit / screenshots]
```

The diagram describes the intended architecture. GhostRun's two runners and both browser drivers have been tested together on synthetic fixtures. A full three-product integration with Atlas has **not** yet been verified.

### GhostRun · test orchestration
- Record and replay browser journeys; API checks, load tests and staging profiles in the existing CLI.
- Named suites, CI verdicts, JSON/JUnit reports, per-step timings and failure evidence.
- MCP for coding agents; deterministic execution without requiring AI.
- [Existing CLI](https://github.com/TechBuiltBySharan/ghostrun) · [Blood experiment](https://github.com/TechBuiltBySharan/ghostrun/tree/experiment/ghostrun-blood/experiments/ghostrun-blood).

### Wisphelm · native browser control
- Owns its own sandbox-enabled Chromium process and private profile.
- Typed navigation, fill, click, visible text/element/title/URL assertions, bounded waits and screenshots.
- Tested pass/fail/skip semantics, deliberate timeout/redirect cases and four concurrent isolated browsers.
- [Experiment and verification](https://github.com/TechBuiltBySharan/ghostrun/tree/experiment/wisphelm-blood/experiments/wisphelm-blood).

### Atlas · external service simulation
- Stateful Razorpay- and WhatsApp-compatible provider APIs, workspaces and scenarios.
- Virtual clock, configurable failures, events and delayed/duplicate webhook deliveries.
- Optional SQLite persistence, CLI and MCP service.
- [Repository and setup](https://github.com/TechBuiltBySharan/atlas).

## Choose your combination

| Runner | Browser driver | Why choose it |
| --- | --- | --- |
| Regular GhostRun | Playwright | Existing supported workflow; broad browser capabilities |
| Regular GhostRun | Wisphelm | Experimental adoption path for people already using GhostRun |
| Blood GhostRun | Playwright | Experimental compatibility and comparison |
| Blood GhostRun | Wisphelm | Experimental performance-first stack |

The alternative runners and drivers are **source-built, opt-in experiments**. Their current verified scope is a controlled Linux local fixture, not real-site authenticated production QA. The published GhostRun package and its default Playwright path remain unchanged.

[Explore the driver comparison and build instructions](https://github.com/TechBuiltBySharan/ghostrun/tree/experiment/ghostrun-driver-comparison/experiments/regular-comparison).

### Try the four-way demo

The [Mythkeel chooser](https://github.com/TechBuiltBySharan/ghostrun/blob/experiment/ghostrun-driver-comparison/experiments/regular-comparison/MYTHKEEL.md) provides an interactive selection, a noninteractive `demo`, and a `doctor` preflight. It validates explicitly supplied, pinned local tools, uses a fresh private fixture project, and runs an actual 30-action API → browser → API suite. All four choices, intentional failure, JSON/JUnit and failure screenshots passed [the chooser CI](https://github.com/TechBuiltBySharan/ghostrun/actions/runs/52679813084). It does not install or update anything automatically, and does not accept real site targets or credentials.

```bash
python3 regular/experiments/regular-comparison/mythkeel.py choose
```

Follow the linked build instructions first. The helper is an experimental local demonstration, not a production installer.

## Why we're studying Blood

[Blood](https://github.com/anomalyco/blood) is an independent, MIT-licensed native-compiling programming language developed by Anomaly. We are testing whether its native execution and small processes can reduce the orchestration overhead of QA tools. We do not claim affiliation or endorsement.

Blood is still pre-alpha; its own [security guidance](https://github.com/anomalyco/blood/security) describes unaudited crypto/TLS and compiler limitations. We keep the established stack available, use bounded synthetic fixtures, and validate functionality before changing release defaults. Atlas's small native scheduler selection proof passed 21 parity fixtures, but the existing in-process Node selector was faster than a per-call native subprocess. We are retaining TypeScript; [read the study and reproduction files](https://github.com/TechBuiltBySharan/mythkeel/tree/main/research/atlas-scheduler).

### Measured results

Full end-to-end CLI elapsed time (including browser launch/exit and report writing), on the same Linux test machine with pinned sandboxed Chromium, identical fixtures and fresh CLI/browser processes; median of the stated trials.

| Runner + driver | Simple suite: 13 actions (8 trials) | Complex suite: 30 actions (4 trials) |
| --- | ---: | ---: |
| Regular + Playwright | 1.98 s | 5.80 s |
| Regular + Wisphelm | 1.66 s | 4.00 s |
| Blood + Playwright | 2.31 s | 6.45 s |
| **Blood + Wisphelm** | **0.49 s** | **3.21 s** |

The Blood + Wisphelm combination was ~4.1× as fast on the short fixture and ~1.8× as fast on the complex one, compared with regular + Playwright. These are **fixture-specific measurements**, not general speed promises. A separate sampled process-tree memory test on the simple workload observed approximately 168 MiB for Blood + Wisphelm versus 333 MiB for regular + Playwright.

The complex fixture deliberately exposed a failure in Wisphelm 0.0.3 when a delayed field was read-only. Version 0.0.4 fixed it with bounded readiness checks and passed the same untouched fixture, including negative cases and concurrent browsers. The short and complex benchmarks use those corresponding driver versions. All timed passing cases and intentionally failing assertions were checked against their expected outcomes.

- [Short workload: methodology, raw samples, per-step timings and reproduction scripts](https://github.com/TechBuiltBySharan/ghostrun/tree/experiment/ghostrun-driver-comparison/docs/benchmarks/ghostrun-four-way)
- [Complex workload: failure, fix, benchmark and limits](https://github.com/TechBuiltBySharan/ghostrun/blob/experiment/ghostrun-driver-comparison/docs/benchmarks/ghostrun-four-way/COMPLEX.md)
- [Follow product readiness and quality gates](https://github.com/TechBuiltBySharan/ghostrun/issues/61)

### 100-case batch throughput (fresh browser per case)

Each combination ran one named suite of 100 independent seven-action browser cases sequentially. All 400 cases and 2,800 UI steps passed; each combination had 100 fixture requests and 100 JUnit cases.

| Runner + driver | 100-case elapsed | Cases/s |
| --- | ---: | ---: |
| Regular + Playwright | 227.20 s | 0.440 |
| Regular + Wisphelm | 149.26 s | 0.670 |
| Blood + Playwright | 389.54 s | 0.257 |
| Blood + Wisphelm | 148.70 s | 0.672 |

Both Wisphelm combinations completed this workload in approximately 35% less elapsed time than regular GhostRun + Playwright. Their elapsed times differed by about 0.4%; this single fixed-order batch cannot establish a meaningful runner performance advantage. One host, no browser reuse, no parallel cases, no memory ranking. [Full batch methodology, reproduction and raw results](https://github.com/TechBuiltBySharan/ghostrun/blob/experiment/ghostrun-driver-comparison/docs/benchmarks/ghostrun-four-way/BATCH.md).

Wisphelm is the browser-control experiment we want to develop into an independently usable tool. GhostRun remains the test orchestration layer. Blood is an implementation option, not a reason to rewrite everything.

### Browser-process reuse (standalone driver study)

Each mode ran two counterbalanced 25-case batches, with a fresh isolated browser context/page per case. All 200 cases and 1,400 UI actions passed.

| Standalone driver | Fresh process: 50 cases | Reused process: 50 cases |
| --- | ---: | ---: |
| Playwright | 18.47 s | 12.87 s |
| Wisphelm experiment | 14.94 s | 7.05 s |

Both improved with reuse; Wisphelm's own mode took 52.8% less elapsed time, and Playwright's 30.3% less. The native result is a local experiment; the driver harnesses have differing implementation/safeguard overhead and are not full GhostRun CLI measurements. [Methods, raw evidence and limitations](https://github.com/TechBuiltBySharan/ghostrun/blob/experiment/ghostrun-driver-comparison/docs/benchmarks/ghostrun-four-way/REUSE.md).

## Case studies

- [RowLab: proving a CSV cleanup workflow with GhostRun](https://mythkeel.vercel.app/case-studies/rowlab/) — signed-out synthetic public sample; stale selector failed, corrected fixture passed nine checks, and an intentional CSV mismatch failed in no-AI CI mode. The page records precise scope and limits.

## What comes next
- Equal-work batch and browser-session reuse studies.
- Wider browser/action coverage, supported platforms and process isolation.
- A three-tool synthetic payment flow: one order, delayed and duplicate callbacks, exactly one fulfillment, and evidence from GhostRun.
- Profile the actual Atlas scheduler and optimize only where measurements justify it.

This repository is a documentation hub, not another testing engine. Each project has its own releases, documentation, issue tracker, license and security guidance.

**Made by BuiltBySharan.**