# Design

## Context

See `proposal.md` for motivation. The target is the Project tab test in `test/panel.test.mjs`,
around lines 2012–2120.

`src/panel/resources.ts` schedules loaders through `Promise.resolve().then(load)`.
`src/panel/project-view.ts` paints the pending config state immediately. The fake SDK host records
requests when its parent-window message listener receives them, before any held reply completes.
Visible loading text therefore does not establish that the request counter is ready.

Prior investigation at rc.3 commit `b68b039bfec041979101b5eb9d7b7c1b3ac71240` forced this ordering
twice: baseline zero, final count two, with one `/specs` request and one `/project/config/document`
request. A temporary barrier variant passed the six pointer/touch and content cases while retaining
the final assertion. The local evidence is `/tmp/opencode/rc3-project-tabs-diagnosis.json`; this
summary preserves the finding if that temporary file is unavailable. Original CI logs do not prove
its exact ordering; the user reports a passing rerun. No upstream host or SDK fault has been
established.

## Goals / Non-Goals

**Goals:** Establish a request-receipt baseline that distinguishes initial reads from extra reads,
including while config remains pending.

**Non-Goals:** Change runtime scheduling or caching, add fixture infrastructure, change CI, or
expand coverage beyond the existing panel/fake-SDK seam.

## Decisions

Before capturing `reads`, use the existing `page.waitForFunction` and `__requests` to wait until
both `/specs` and `/project/config/document` have been recorded. Apply this to all six cases, not
only loading content: config content alone does not establish receipt of the specs request. Keep the
existing UI readiness waits.

After capturing the existing count of `/specs`, `/project/config/document` and `/spec`, assert that
it is exactly two. The presence checks establish one of each initial request; the exact count also
rejects duplicates or an unexpected spec-document read before interactions. Keep the final
count-equality assertion unchanged.

Keep `__holdConfig()` active until after the tab/theme/keyboard interactions and the final
read-reuse assertion. Awaiting completion instead would remove pending-read coverage or deadlock the
loading case. A fixed delay or test retry would only hide the ordering; changing runtime scheduling
would address the wrong layer. No helper or new test file is needed.

## Risks / Trade-offs

- Missing initial requests cause a bounded wait failure rather than a misleading duplicate-read
  assertion. Use the existing Playwright timeout, without increasing it.
- The baseline names the fixture's expected read paths. This coupling already exists in the final
  assertion and should change with any intentional read-policy change.
- Focused repetitions cannot prove absence of every race. Combine the existing forced-order evidence
  with focused browser runs and the next authorised native macOS CI result.
- No migration or product rollback is needed. This is a test-only change; do not rebuild tracked
  bundles as part of implementation unless needed to prepare the test environment.
