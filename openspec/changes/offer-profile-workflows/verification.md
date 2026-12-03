# Verification

Verified revision: `c83a0caa385be11cd4f0991ad4e7184ae0fa1a45`. Source tree:
`79f359a90128b55c40336fbfcfe646b7d0474a99`. The final accounting changes only planning evidence, not
product source or installable bundles.

## Automated checks

All runs used an immutable export of that revision and disposable CLI configuration. The native
runner was `/tmp/opencode/profile-final-verification.py`.

- `npm run check`: 366 passed, 0 failed, 53 skipped. Node 22.22.1, OpenSpec 2.1.0, Playwright
  1.63.0, Chromium 153.0.8010.12. Lint, formatting, type checking and final build passed; panel,
  status and service bundles were rebuilt.
- `OPENSPEC_TEST_BROWSER=firefox node --test test/panel.test.mjs test/integration.test.mjs test/document.test.mjs`:
  253 passed, 0 failed, 53 skipped. Native Firefox 155.0.
- The same three suites with `OPENSPEC_TEST_BROWSER=webkit`: 253 passed, 0 failed, 53 skipped.
  Documented Docker setup with private locked dependencies, Node 24.20.0, OpenSpec 2.1.0 and WebKit
  26.6. Image:
  `mcr.microsoft.com/playwright@sha256:eff16c30e6f3f4af0a03fa4b706120d5e9b0891c344a27d64559aff5900a4a27`.
- CLI 2.0.0 floor:
  `OPENSPEC_TEST_INSTALL=npm node --test test/service.test.mjs test/integration.test.mjs test/harness.test.mjs`,
  with 2.0.0 first on `PATH`: 102 passed, 0 failed, 2 skipped.
- CLI 2.3.0: 13 focused service checks passed, 0 failed, 0 skipped. Pattern:
  `workflow settings save|skills reports|skills keeps default|skills dry run|setup installs|CLI preserves argument boundaries|both profile config writes|post-update verification cannot`.
  This includes actual-profile failures, core-plus-optionals, custom-no-core, zero/partial skills,
  empty-dry-run no-op limitations and no init repair.

The skips are disabled Work Status coverage, not unrun profile-workflow checks. Strict change
validation passed. Diff inspection found no manifest, dependency, permission, release-flag,
development-host or CLI-installer changes in this feature.

Local logs:

- `/tmp/opencode/profile-final-c83a0ca/{check,firefox,cli-floor,cli-230}.log`
- `/tmp/opencode/profile-final-docker-c83a0ca/{docker,webkit,firefox-comparison}.log`
- Docker runner: `/tmp/opencode/profile-final-docker.py`

Supplemental Docker Firefox retains the known pre-feature long-custom-tab End-scroll failure. The
About semantic-grid assertion passes there. The position-swap proof and rejected rectangle
subtraction are retained in `/tmp/opencode/profile-about-assertion-correction-report.md`. Neither
supplemental failure classification nor this pass substitutes for native Windows/macOS.

## Loopback host acceptance

Candidate installed at `/home/node/openspec-android-footer` in
`openspec-live-9158040-openchamber-1`, exposed only at `127.0.0.1:57124`. The runtime was replaced
from the rebuilt candidate, then actually Disabled and Enabled. Final readback confirmed Enabled and
all installed-file hashes matched the candidate. Host CLI: OpenSpec 2.0.0; Node 24.23.0.

In disposable `/workspace/profile-revised-proof`:

- Six core checkboxes checked and disabled, optionals selectable in two columns.
- Apply without a root saved the profile without initialising. One confirmed setup created the
  absent root using the saved core-plus-Verify profile.
- An external `custom` profile containing only `ff` produced a core-inclusive draft with Apply
  enabled. Opening and closing Settings performed no profile write.
- Apply saved core plus Fast-forward and Verify, freshly verified skills, and reported success. A
  deliberately stale project skill then produced Sync; Sync verified the repaired skills before
  success. Both retained the listing count at 3.
- Tooltip text and its on/off behaviour passed. Goal/Labels aligned at 650px; the actual mobile
  drawer stacked them at 360px with an 8px gap, auto-sized goal and no horizontal overflow.

In disposable `/workspace/profile-revised-no-tools`:

- The fixture was initialised once with `--tools none` while its root was absent.
- With an existing root, zero skills and an empty dry run, Apply saved core plus Verify but reported
  missing skills and the no-tools limitation, without success or setup.
- Sync was offered despite the empty dry run. One zero-skills Sync retained the limitation and
  missing guidance, without success, setup or a listing reload.
- After copying only the Propose skill into the fixture, one further Sync retained the partial
  missing-skills guidance without success or setup. Settled Settings again showed locked core and no
  setup action.

Fresh SDK context before writes confirmed the exact registered disposable directory and null
session. No workflow session or worktree requests were made. A post-mobile SDK sessions snapshot
remained `loading` after a bounded 30-second subscription check. This is an explicit limitation, not
activity or session-status acceptance. Physical Android acceptance remains a next-RC check.

The desktop host retained a wide iframe when only its viewport was shrunk; the narrow proof used the
actual mobile drawer instead. A notification intercepted Close after B's completed Apply. The saved
profile and installed skills were reconciled before resuming; Apply was not replayed. Neither
interruption was repaired with product changes or mutation retries.

Host evidence lives under `/tmp/opencode/profile-revised-host/`:

- `accept-A.json`, `accept-A2.log`, `verified-apply.png`
- `mobile-layout-proof.log`, `narrow-mobile-drawer.png`
- `accept-B.json`, `accept-B2.log`, `accept-B-resume.log`, `no-tools-limitation.png`
- `partial-skills-settings-settled.png`
- `profile-before.json`, `profile-restored.json`
- `final-host.log`, `final-host.json`, `final-enabled.png`

## Final host state and remaining work

The captured pre-acceptance configuration was `profile: core`, with `workflows` absent/null. Only
those fields were restored through the CLI, and a fresh configuration read matched the capture. The
candidate remains installed and Enabled; no restoration of the prior runtime was requested. All
three final bundle hashes are recorded in `final-host.json`.

Both disposable projects remain for inspection. `profile-revised-proof` has eight installed skills
and the `profile-proof` change. `profile-revised-no-tools` has only Propose and no changes. The last
verified context was the latter directory with a null session. The host was left on Settings >
Extensions > OpenSpec. Unrelated projects, extension, credentials and networking were left
untouched. The browser was closed and the exclusive host lease ended after final inventory.

Tasks 6.3 and 7.1 to 7.3 are complete; 17 of 18 tasks are checked. Task 7.4 belongs to the separate
native-CI child on `test/1.4.0-profile-workflows` and remains in progress pending Windows/macOS
results and removal of its temporary trigger. Its first run passed Windows but exposed a Settings
readiness wait in the macOS shared-root integration test. The separate test-only correction,
independent review and rerun are not covered by this revision's proof. This evidence does not
approve publication, PR #14 merge/closure, a tag, a release, main promotion or worktree deletion.
