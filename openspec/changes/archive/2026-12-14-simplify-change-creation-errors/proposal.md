# Proposal

## Why

Failed change creation turns a simple form correction into a confusing recovery workflow. A
duplicate name should produce a useful error and leave the draft ready to edit, rather than expose
conditional inspection, dismissal and read-retry controls.

## What Changes

- Keep only `Cancel` and `Create` in the New change dialogue, including after an error.
- Preserve the entered name and goal and return to editing after a failed attempt.
- Report the original error through the existing persistent error toast.
- For uncertain outcomes, perform one fresh listing in the original project internally, then explain
  whether a matching change was found, was absent, or could not be checked.
- Keep uncertainty honest: finding a matching change does not prove this attempt created it. Never
  automatically retry creation, overwrite an existing change, or claim rollback.
- Allow another explicit Create after the internal check settles, even when that check fails. Manual
  inspection remains the user's decision rather than a dialogue recovery requirement.
- Preserve originating-context guards, pending-request protection and successful creation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: Replace the conditional failed-creation recovery controls and unresolved-read
  lockout with retained editable drafts, error feedback and internal uncertainty checking.

## Impact

- Panel creation flow, create-specific client error handling and controller integration, plus the
  tracked installable panel and Work Status bundles sharing that client.
- Existing fake-host panel tests and a local development-host check, as agreed. No new test files,
  service tests or CLI-output tests are planned.
- The current spec explicitly requires inspection and read-retry controls and disables creation
  after failed reconciliation. This intentionally changes that user-facing recovery contract.
- No new permissions, SDK calls, dependencies, CLI commands, flags or output fields. Service error
  classification and private protocol remain unchanged.
- Classified as an improvement targeting 1.5.0. The target is scheduling intent, not release
  approval.
