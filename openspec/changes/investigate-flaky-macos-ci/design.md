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

### Reproduce natively before selecting a correction

Linux trials do not fail, so failing evidence must come from GitHub Actions. Temporary CI branches
repeat the native job: one changes only the workflow (repeat matrix and focused menu repeats) to
reproduce with unchanged tests; another adds a low-overhead probe to the menu test only. The probe
records window-level resize, scroll, focus, pointer and key events and the call stack of each menu
popup removal, without synchronous layout reads, and writes them when an iteration fails. The SDK's
close callers (`onResize`, `onScroll`, `onFocusOut`, `dispose`, `onPopupKey`) then distinguish a
queued iframe resize or outside scroll from focus loss or a re-render that replaces the menu.

Select the correction from that evidence, at the layer it implicates, and show a controlled failure
without it before claiming the pass with it. Repeated native runs, not one green run, prove it.

### Keep the locked browsers; treat upgrades as experiments

The user directed that the proven menu correction stays and that the candidate keeps the locked
Playwright 1.63 browsers. Playwright 1.65 carries an upstream mitigation for the Windows connect
failure, but its newer engines change computed-style serialisation and its Firefox crashes the
Settings view natively, so it is recorded as an experiment, not adopted. The Windows correction is a
narrow test-launch workaround on the same Chromium: disable `TcpPortRandomizationWin` while keeping
Playwright's default disabled features. Upstream documents this workaround (Playwright #43545,
#43605); our captured `TCP_CONNECT_ATTEMPT` `os_error 10055` matches its symptom, but no causal
contrast of our own selects it.

### Wait for the panel's own resize at each viewport step

The probed native failures show the menu test racing its own viewport change: the panel's 360×700
`resize` can arrive after Enter opens the menu, and SDK 2.7.3 closes menus on any window resize.
Closing on resize is reasonable upstream behaviour, so the correction is test synchronisation:
record panel resizes before the first change and wait for each step's own event before measuring or
opening the menu. Polling for expected geometry, sleeping or retrying would hide the ordering
instead of fixing it.

### Restore lost touch emulation in the harness

Native failing samples show Playwright's `hasTouch` emulation in effect at page start and later lost
in both frames, and a same-target reapply restoring sampled elements to touch size. The panel CSS
responds correctly, so the defect is in the emulated device, upstream of the panel (Playwright 1.63
with Chromium 153 on native macOS; the exact trigger is not established). Touch pages therefore
reapply the emulation as soon as the coarse-pointer query reports its loss, through one session that
is never detached, because detaching a session that set touch emulation resets it. Polling for the
expected size or retrying the assertion would instead hide the lost device. The listener is
event-driven, so a measurement can still read the loss before the change event fires, as two of the
three native failures did; it reduces the exposure rather than guaranteeing the device before each
measurement.

The three measurements the failures came from therefore check the device themselves: each reads
`navigator.maxTouchPoints` once before any geometry and, only when it is 0 on a Chromium `hasTouch`
page, awaits the same-target restore before measuring once. That covers a loss the page already
reports when the measurement starts, which every observed failure did. It does not guarantee the
device before earlier actions or against a later loss, and the original result stays authoritative.

Touch contexts measuring fine-pointer sizes are a separate signature: the menu test's `28 !== 44`,
and listed buttons at 28 px in another touch test that the barrier does not touch. Probed native
samples show healthy pointer media and sizing even while a resize is pending, so the barrier is not
claimed as its fix. A cause needs a failing sample captured in the original height evaluation only
on mismatch, without extra browser round trips before the assertion.

## Risks / Trade-offs

- Linux Chromium, Node 22 evidence does not establish native macOS ARM64/Node 24 acceptance. Require
  separately authorised exact-candidate native coverage for release.
- The negative controls inject valid read receipts through the fake host, not an unexpected product
  loader. They test the assertion's sensitivity, not a new runtime path.
- Feature bundles rebuild with dependency-path comments differing because dependencies are copied
  rather than symlinked. Exact normalisation of those comments yields identical bytes; preserve the
  raw diffs and audit rather than claiming raw bundle identity.
- Before RC2, menu and setup investigation were blocked on failing-sequence diagnostics and separate
  native permission; the post-RC2 decisions above record what native evidence selected. Do not close
  the combined investigation solely on guidance-test evidence.
