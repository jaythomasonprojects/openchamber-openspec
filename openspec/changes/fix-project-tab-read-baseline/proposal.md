# Proposal

## Why

The Project tab test can capture its request baseline before the fake SDK host receives the initial
reads, then report those legitimate reads as duplicates. This reproduced the rc.3 macOS failure
signature; the reported passing rerun does not remove the race. Target: bug fix for 1.4.0.

## What Changes

- Wait for both initial Project read requests to reach the existing fixture before capturing the
  baseline in every pointer/touch and short/empty/loading case.
- Assert the expected initial read count, retaining the final no-extra-read assertion and all
  existing layout, focus, keyboard, theme and mounted-panel checks.
- Keep config pending during loading-case interactions so pending-read reuse remains covered.
- Use focused validation at the existing panel/fake-SDK seam, without new test files, helpers,
  retries, fixed delays or workflow changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Existing Project read-reuse and native verification requirements remain unchanged.
`skip_specs: true` records this test-only correction.

## Impact

Implementation is confined to the existing Project tab test in `test/panel.test.mjs`. There are no
runtime, manifest, SDK, CLI, dependency or generated-bundle changes, and no consumer-facing
compatibility impact. The release target expresses scheduling intent, not validation or shipping.
