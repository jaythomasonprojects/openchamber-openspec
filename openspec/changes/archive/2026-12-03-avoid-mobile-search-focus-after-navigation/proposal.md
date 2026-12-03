# Proposal

## Why

After deletion or Back from a change whose card is gone, the board focuses Search. On a phone that
can raise the keyboard without an intention to type. Address
[issue #8](https://github.com/jaythomasonprojects/openchamber-openspec/issues/8) using the relevant
part of Daniel's fork.

## What Changes

- Target 1.4.0. On touch, successful deletion and Back without a visible return card focus the
  existing Project and specs navigation control instead of Search.
- Keep Back's existing card focus when that card remains available.
- Keep keyboard/mouse Search focus and intentional Search input unchanged.
- Scope this change to those navigation fallbacks. The fork's additional New change and metadata
  autofocus changes are not included.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: touch navigation restores focus without entering Search.

## Impact

Reuse the relevant controller logic and fine/coarse navigation regressions from
`deinspanjer/openchamber-openspec-v2`, branch `v2/no-touch-autofocus`, commit
`8430a3c503520cbe557218dbb8f1e5415c0920e3`. This branch is based on rc.2 and is not an open PR;
adapt its narrow diff to current dev rather than merge the fork wholesale.

The SDK already exposes optional device reports. Reuse the existing panel test's fake SDK host; no
service call, permission, dependency or new test file is required. Focus assertions establish the
target, not whether every physical phone's keyboard opens. Keep physical-device evidence separate
from browser emulation.
