# Proposal

## Why

Repeated native macOS CI failures interrupt release verification. Controlled local reproduction
establishes a guidance-test request-baseline defect, while menu disappearance and a historical setup
response remain unexplained. Treating a green rerun or the completed Project-tab correction as a fix
for all three would lose those distinctions.

## What Changes

- Preserve the original capture and add the authorised disposable reproduction, exact request
  timeline, negative controls and source/dependency audit in [evidence](README.md).
- Credit the existing profile-workflows guidance-test adaptation in
  `7e018a3a3fcae80574578a749e5494b6aa56bf02`: receive the known initial reads before the baseline,
  await the applied theme, and retain the no-extra-request assertion. Do not implement it twice.
- Keep the already-fixed Project-tab initial-read baseline separate from this guidance test.
- Leave menu and historical setup causes unresolved until a failing sequence supplies evidence. This
  report does not authorise implementation, native access, remote CI changes/reruns/pushes,
  live-host operations or release publication.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The selected guidance correction is test synchronisation, not externally observable behaviour.
`native-ci` already requires reproducible checks and visible failures. `skip_specs: true` records
this test/evidence-only scope, not acceptance of the unresolved symptoms.

## Impact

Planning and evidence only in this change. Disposable diagnostic changes used the existing
panel/fake-SDK seam and were restored outside the repository's retained test source. Separate copied
dependencies matched the locked packages. No permanent test, runtime, bundle or workflow changes are
included. Feature integration and exact-revision native release gates remain separate work.
