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

The skips are release-feature-disabled coverage, not unrun profile-workflow checks. Strict change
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

Tasks 6.3 and 7.1 to 7.3 retain their historical acceptance above; 17 of 18 tasks are checked. The
following clean-candidate proof supplements that record without replacing it.

## Clean candidate and RC2 scope exception

Candidate `6580aa40b05430a78817dd60883b750b3c4b185c` starts from acceptance record
`4dba96a09776b85e51884e016b56b84c26e943e9` and retains the exact product source tree and committed
bundles above. Only the independently reviewed test corrections and a temporary native push trigger
were added:

- `6238ee4`: await the fresh Settings profile before asserting Apply.
- `24549d9` and `54ff3c1`: control the existing 45 ms command delays within the original 70 ms
  shared request budget, retain all original assertions and fail entry gates on early request
  settlement.
- `76e1563`: await the complete scoped detail-read inventory before sampling its baseline.

The approved original commits and exact cherry-pick mappings are recorded in
`/tmp/opencode/native-profile-ci-1-4/clean-candidate/assembly-audit.json`. No diagnostic collectors,
helper hooks, dependency changes or unscheduled timing-policy planning were imported.

With separate disposable HOME/config directories, one `npm run check` passed lint, formatting,
types, tests (366 passed, 0 failed, 53 skipped) and the final build. One documented CLI 2.0 floor
run passed 102, failed 0 and skipped 2, with npm-global provenance verified. No test retries or
bundle reconciliation were needed.

The single
[clean native run 47215822365](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47215822365),
attempt 1, tested the exact candidate:

- Windows job `144644943579`: 366 passed, 0 failed, 53 skipped. Both npm and checksum-verified
  standalone installation/launcher checks passed.
- macOS job `144644943316`: 365 passed, 1 failed, 53 skipped. The npm launcher passed; standalone
  installation and launcher were skipped after the suite failure. The New chat menu item's
  `press("Escape")` timed out at `test/panel.test.mjs:13043`.
- The 53 suite skips on each platform are 36 disabled Work Status and 17 disabled Project authoring
  cases. The two local floor skips are disabled Work Status cases.

The temporary workflow filter was restored locally to the original permanent bytes after both jobs
finished, without a cleanup commit or push. HEAD and the remote candidate remain at the tested
revision. Complete raw logs, source identities, actual-versus-pinned tool limitations and hash
manifests are retained in `/tmp/opencode/native-profile-ci-1-4/clean-candidate/`, starting with
`PREPUSH.md` and `native/REPORT.md`.

Task 7.4 remains unchecked: the original two-platform pass requirement was not met. The user
explicitly deferred CI flakiness from RC2 to the existing `investigate-flaky-macos-ci` change,
requesting a fix before the following release without assigning a future version. The macOS cause
and earlier Windows `ERR_NO_BUFFER_SPACE` failures remain unresolved. Neither the scope exception
nor the reviewed test corrections are a native pass, bug closure or full release acceptance.

Independent static review of the full published-RC1-to-RC2 code delta found no new actionable
correctness/security blockers and verified the frozen code/export hashes. The full review and
follow-up are retained verbatim in `build/rc2-handoff/CODE-REVIEW.md`, with message provenance
beside it. This does not complete the user's final handoff approval or manual Docker acceptance,
both required before any new commit. Physical Android app acceptance also remains pending in
`fix-android-footer-safe-area` task 3.1; browser emulation and earlier host checks do not complete
it. All reconciliation edits remain uncommitted. This record does not approve integration,
publication, PR #14 merge/closure, versioning, a tag, a release, main promotion, archive or worktree
deletion.

## RC2 final acceptance and archive handoff

Jay approved the revised Docker Settings preview against working-source manifest
`c29c3f34604f22899ed0464d85107f06a96831841334f559af84d7c2601f7eb9`, completing task 8.5. The
eight-file runtime identity remains recorded in
`/tmp/opencode/profile-rc2-checkbox-flex/final-preservation.json`. That earlier receipt's pending
manual-acceptance fields are historical; Jay's subsequent approval is the manual acceptance.

Task 8.6 subsequently completed against `test/panel.test.mjs` SHA-256
`d1b06de6c4236e684402b41c8bc2211c96f32cb1a93357d1628743a5ad4b0059`. The post-fix `npm run check`
passed lint, formatting, types, tests (366 passed, 0 failed, 53 disabled-feature skips) and the
final build. Strict feature validation with the official isolated OpenSpec 2.1.0 passed, and fresh
changed-code handoff review cleared. Command, environment, test identity and exit receipts remain in
`/tmp/opencode/rc2-validation-cli-2.1/post-fix-check/`; the strict-validation command and result
remain in its sibling `release-check/`. No checks were repeated for this acceptance summary. Earlier
`6580aa40` freezes and pending-status receipts remain historical and do not independently clear the
later UI.

Current progress is 23 of 24 tasks. Task 7.4 remains unchecked with its original two-platform pass
criterion: the user approved this archive with the parked-CI warning, not as a native pass. The
original macOS and intermittent Windows causes remain unresolved in `investigate-flaky-macos-ci`.
Physical Android task 3.1 remains unperformed in the separate active `fix-android-footer-safe-area`
change. Archive and main-spec sync approval does not authorise commits, versioning, tags, pushes,
release publication or another CI execution.
