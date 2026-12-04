# Proposal

## Why

Repeated native macOS CI failures interrupt release verification, with different assertions failing
across attempts. Preserve the complete available diagnostics before temporary files disappear so a
later investigation can establish causes rather than treating a green rerun as a fix.

## What Changes

- Capture the two failed RC1 macOS attempts, the passing instrumented native comparison, bounded
  Linux trials and clearly separated historical context in [evidence](README.md).
- Preserve the later macOS Escape and Windows `ERR_NO_BUFFER_SPACE` evidence under this existing
  investigation. Root causes and any corrective approach remain unproven; passing observations and
  reviewed test corrections do not resolve those risks.
- Defer this bug from RC2 under the user's explicit scope exception and fix the flakiness before the
  following release. Keep it unscheduled without assigning a future version. This is not bug
  closure, a native pass or full release acceptance.
- Park further experiments while RC2 undergoes final code review and the user's Docker acceptance.
  No product, test or CI configuration changes are authorised here. The reconciliation remains
  uncommitted until the user approves committing it.

## Capabilities

### New Capabilities

None proposed at this investigation stage.

### Modified Capabilities

None selected. `native-ci` already requires reproducible native checks and visible failures. Whether
findings require a behaviour change and delta spec is a later planning decision, not a reason to
invent requirements or mark specs skipped.

## Impact

Evidence and partial planning only. Potential investigation boundaries include the existing panel
test harness, retained-read assertions, popup lifecycle and native execution environment. No
implementation design, delta specs or tasks are captured yet. This is not a completed plan, verified
fix, proof of product crashes or approval to weaken tests.
