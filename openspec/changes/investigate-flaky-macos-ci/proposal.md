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
- Retain the two failed RC1 macOS attempts, the passing instrumented native comparison, bounded
  Linux trials and clearly separated historical context in [evidence](README.md).
- Preserve the later macOS Escape and Windows `ERR_NO_BUFFER_SPACE` evidence under this existing
  investigation. Root causes and any corrective approach remain unproven; passing observations and
  reviewed test corrections do not resolve those risks. Leave menu and historical setup causes
  unresolved until a failing sequence supplies evidence.
- Defer this bug from RC2 under the user's explicit scope exception and fix the flakiness before the
  following release. Keep it unscheduled without assigning a future version. This is not bug
  closure, a native pass or full native acceptance.
- Park further experiments. This investigation does not authorise new product, test or CI changes,
  native access, reruns, pushes or live-host operations. Final code and Docker approval and RC2
  release authorisation were given separately, not by this bug.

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
