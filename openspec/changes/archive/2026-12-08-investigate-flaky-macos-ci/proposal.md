# Proposal

## Why

Intermittent native CI failures blocked reliable release verification. Separate test-ordering
defects from browser and CLI failures before choosing corrections.

## What Changes

- Adopt the existing guidance-test baseline correction without duplicating it.
- Synchronise menu checks with the panel's resize and restore lost test-device emulation.
- Apply narrow upstream browser/CLI mitigations while retaining assertions and locked browsers.
- Prove the selected inputs on native Windows/macOS and integrate on `dev`.
- Keep release authorisation and later exact-candidate acceptance separate.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is test/CI maintenance; `skip_specs: true` records that no product requirements change.

## Impact

Existing tests and CI configuration. No product behaviour, permissions or stable-release promotion.
Corrections, verification links and limitations are recorded in [the outcome](README.md).
