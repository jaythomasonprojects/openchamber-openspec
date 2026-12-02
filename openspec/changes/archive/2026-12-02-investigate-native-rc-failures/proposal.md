# Proposal

## Why

Windows npm launches reject multiline Goals before OpenSpec starts. Native verification also
contains an obsolete keyboard-order assertion and an unresolved macOS stale-menu failure, blocking
reliable 1.3.0 acceptance.

## What Changes

- Preserve multiline Goals through explicitly recognised standard Windows npm Node wrappers,
  retaining security-fixed cross-spawn.
- Allowlist tested stock wrapper templates rather than interpreting batch programs. Preserve the
  existing execution path for unfamiliar or customised wrappers.
- Explain secure multiline rejection for unsupported launchers through existing error notifications,
  with actionable guidance and non-sensitive reporting details. Never retry creation automatically.
- Correct the label test to follow documented More-before-Apply tab order.
- Establish synchronised fake-host evidence for the stale-menu failure before deciding whether a
  product correction is needed.
- Make integration fixtures launch-safe without replacing product-launcher coverage with
  fixture-only checks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cli-execution`: preserve multiline argument values for supported launchers and explain
  unsupported transport without confusing it with uncertain creation.
- `native-ci`: require native npm multiline and injection coverage through the product launcher,
  alongside independent standalone evidence.

## Impact

The existing CLI module, creation adapter and HTTP error handling, service export, fixture launcher,
README, existing service/panel/integration tests and tracked bundles are affected. Keep
security-fixed cross-spawn.

The launch boundary recognises the stock npm Node wrapper templates described in design.md. It does
not promise multiline transport through arbitrary batch wrappers. Unrecognised wrappers retain
existing execution and injection protection; securely rejected creation receives actionable
guidance.

No OpenSpec CLI flag, minimum version, installation prefix, reinstall or manifest-capability change
is required. Reuse existing dependency primitives where useful, declaring directly imported
transitive dependencies explicitly. Do not add read-cmd-shim solely for target extraction:
whole-template matching already supplies the target and is required to preserve wrapper semantics.

Full release acceptance is consolidated here for this change and `allow-changes-without-a-goal`,
rather than repeated in each implementation worker. Feature flags remain the separate
`standardise-release-feature-flags` change. Planning completion is not implementation or release
evidence.

Evidence: https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46764720303
https://github.com/moxystudio/node-cross-spawn/security/advisories/GHSA-ghv9-86vm-4v8m
