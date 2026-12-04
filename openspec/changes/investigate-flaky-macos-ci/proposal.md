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
  investigation. Before RC2, root causes and any corrective approach were unproven; passing
  observations and reviewed test corrections do not resolve those risks. Menu and historical setup
  causes stay unresolved until a failing sequence supplies evidence; the post-RC2 work below records
  that evidence where it exists.
- Defer this bug from RC2 under the user's explicit scope exception and fix the flakiness before the
  following release. Keep it unscheduled without assigning a future version. This is not bug
  closure, a native pass or full native acceptance.
- Experiments stayed parked through RC2. Final code and Docker approval and RC2 release
  authorisation were given separately, not by this bug.
- Reopen the investigation after RC2 at the user's explicit request: reproduce the native failures
  on GitHub Actions from temporary CI branches, select a correction only from failing-sequence
  evidence, prove it with repeated native macOS runs and passing Windows runs, then integrate it on
  `dev` and confirm the resulting `dev` run. Temporary diagnostic and repeat workflows stay on those
  branches. No tags, releases, stable `main` promotion or live-host operations.
- Keep the proven menu resize correction. The main candidate stays on the locked Playwright 1.63
  browsers with the CLI 2.1.1 pin. For the Windows connect failure, prefer a narrow same-browser
  network-feature workaround once a native A/B supports it and normal CI passes. A broad Playwright
  upgrade is experimental only: its native data is recorded as such, and its fallout is not pursued.
- Focus the touch-geometry work on the observed absence of touch emulation, not on browser upgrades.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. The selected guidance correction is test synchronisation, not externally observable behaviour.
`native-ci` already requires reproducible checks and visible failures. `skip_specs: true` records
this test/evidence-only scope, not acceptance of the unresolved symptoms.

## Impact

Evidence, plus the test or product correction that native failing evidence selects. Disposable
diagnostic changes use the existing panel/fake-SDK seam and stay outside the retained test source;
the permanent workflow keeps its `dev`/`main` filters. Separate copied dependencies matched the
locked packages for the earlier local reproduction. Feature integration and exact-revision native
release gates remain separate work.
