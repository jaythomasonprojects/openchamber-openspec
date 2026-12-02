# Proposal

## Why

Release 1.3.0 needs to hide unfinished features without removing their implementations. The
panel-only constants and unconditional Work Status contribution need one understandable release
policy, with retained tests that follow the selected features.

## What Changes

- Keep one shared set of maintainer-controlled boolean release flags for Board filtering, Project
  authoring and Work Status. True means available; all three are false for 1.3.0.
- Use the flags to omit disabled UI rather than disable or refactor its retained back end. Preserve
  the existing authoring-presence read gate, but add no general dispatch, subscription or mailbox
  shutdown system.
- Manually omit the Work Status contribution from the installed manifest when its flag is false.
  Keep the section source, HTML, bundle and build command for later review. Check manifest/flag
  consistency through the existing manifest test.
- Replace fixed authoring-test skips with flag-dependent skips and retain Work Status UI tests with
  the same policy. Keep disabled-state checks and shared functionality covered.
- Keep board activity, session links, normal workflows and read-only Project documents available.
- Align user-facing guidance with the disabled release. Record the manual manifest step and the
  requirement to review and verify a feature before enabling it.

## Capabilities

### New Capabilities

- `release-feature-flags`: Maintainer-controlled release selection, omitted UI, manifest consistency
  and feature-dependent test eligibility.

### Modified Capabilities

- `project-overview`: Refer to the shared authoring release flag instead of a panel-local constant,
  preserving read-only documents and the existing absence of authoring-presence reads.
- `session-change-section`: Make contribution conditional on the Work Status release flag; retain
  section behaviour as an enabled-only contract rather than require it in 1.3.0.

## Impact

- Implementation will touch the release flag source, its two panel consumers, the static manifest,
  affected cases in existing tests and release guidance. No application implementation is performed
  by this proposal.
- The intentional visible change is removal of Work Status, including its section chooser entry.
  Existing installations need an extension update; reloading a frame is not an installation update.
  No session links or stored feature data are removed.
- Keep service routes, mailbox work, workflow dispatch, shared activity, permissions, dependencies,
  SDK/host floors and CLI calls unchanged. The SDK supports contribution omission directly.
- Reuse the existing panel fake host, manifest/service test and local/shared integration suites. No
  new test file, helper, runner or enabled-feature build matrix is needed.
- `viewer-layout` already requires Filter absent in 1.3.0 and remains valid without a delta. The
  pending Project authoring and tracking changes retain ownership of their feature designs and
  acceptance. Do not edit them, archived evidence or the broader backlog as part of this change.
- Planning targets do not enable features: Board filtering targets 1.4.0, Work Status/tracking
  improvements 1.6.0 and Project authoring 2.0.0. These dates do not accept the retained
  implementations.
