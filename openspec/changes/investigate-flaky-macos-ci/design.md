# Design

## Context

See `proposal.md` for scope and [the reproduction report](evidence/reproduction/report.md) for
commands, revisions and complete outcomes. The guidance test is distinct from the archived
Project-tab baseline correction. Only the former remains unsynchronised in RC1 and dev.

Opening Project queues `/specs` and `/project/config/document` through retained reads. Guidance and
the Planning root field can be visible before the parent fake-SDK listener receives those messages.
The original test samples that parent's total request count without awaiting the two receipts.

## Goals / Non-Goals

**Goal:** distinguish initial requests from additional requests without weakening the retained-read
assertion, and give the existing feature adaptation evidence-backed correction credit.

**Non-goals:** a second corrective patch, product scheduling/caching changes, new fixture helpers,
workflow changes, altered keyboard dispatch, sleeps, retries, longer timeouts or release acceptance.

## Decisions

### Use receipt ordering, not elapsed time

The disposable experiment holds the two existing SDK messages before the fake host records them,
retaining their payloads and sources. After visible guidance, field geometry and Refresh focus have
passed, the old test captures 15 requests. Releasing those two messages produces 17, each initial
path exactly once, before any theme event. Four trials across RC1 and dev fail the original
no-extra-request assertion.

The gate changes transport scheduling, not product code. It demonstrates a real defect in the test's
ordering and exactly reproduces the numerical symptom. The original macOS event was not traced, so
its exact request paths remain an inference, not an observation.

### Adopt the feature's existing barrier, without duplicating it

Profile-workflows commit `7e018a3a3fcae80574578a749e5494b6aa56bf02` adapts the same test for the
skills-sync alert. Its initial and refreshed `/summaries` and `/project/skills` receipt checks
separate board generations; the Project barrier checks one receipt each for `/specs`,
`/project/config/document` and `/project/skills-check` before the baseline. It also awaits the
applied light theme. Retain those checks and the final total-count equality assertion.

In the same feature runtime, delayed initial receipts pass twice at 18/18. Removing only the Project
barrier fails at 18/16, while retaining the initial/refresh barriers and applied-theme wait.
Injecting one extra `/specs` or `/project/config/document` receipt after the baseline fails at
19/18. These controls isolate the barrier's effect from feature runtime changes and show that it
still detects extra reads.

Do not add another fix on dev while that test adaptation is being integrated. A separate minimal
test-only patch would be a new decision only if the feature adaptation is not adopted.

### Do not infer menu or setup fixes from passing runs

SDK 2.7.3 closes menus on outside scroll, resize or focus leaving the wrapper. Neither the original
failure nor the passing native observation identifies which mechanism, if any, caused the failed
Escape lookup. The two new unchanged Linux menu invocations passed. No upstream defect or product
workaround is established.

The historical setup failure lacks HTTP status, error code/outcome and per-command timings.
Whole-test duration does not prove a deadline failure. Existing successful instrumented comparisons
do not recover that missing response. No artificial timeout or repeated local setup run is accepted
as its root cause.

## Risks / Trade-offs

- Linux Chromium, Node 22 evidence does not establish native macOS ARM64/Node 24 acceptance. Require
  separately authorised exact-candidate native coverage for release.
- The negative controls inject valid read receipts through the fake host, not an unexpected product
  loader. They test the assertion's sensitivity, not a new runtime path.
- Feature bundles rebuild with dependency-path comments differing because dependencies are copied
  rather than symlinked. Exact normalisation of those comments yields identical bytes; preserve the
  raw diffs and audit rather than claiming raw bundle identity.
- Menu and setup investigation remain blocked on failing-sequence diagnostics and separate native
  permission. Do not close the combined investigation solely on guidance-test evidence.
