# Tasks

Target 1.4.0. Integrate PR #14 first, then the Settings, Project and layout work. Real-CLI tests use
a disposable `HOME`/`XDG_CONFIG_HOME`; never change the developer's OpenSpec profile.

Reopened tasks need implementation and fresh verification against the revised scope. The independent
race repairs in `76b5ba3`, `cea9993` and `4347f96` remain regression evidence, not acceptance of the
core-locked picker, absent-root-only setup or verified installation outcomes. Retain their existing
service and fake-host coverage for held writes across Refresh/reopening, replacement-context reads,
independent telemetry mutations and failed drafts after settled reconciliation.

## 1. Adopt PR #14's profile-aware board

- [x] 1.1 At `test/service.test.mjs` and `test/contracts.test.mjs`, adapt the contributor's profile
      cases and confirm the current service and decoder fail them. Integrate profile discovery,
      decoding and Fast-forward/Continue skill discovery. Verify core ignores a stored custom list,
      custom reports its list, a rejected or absent profile gives null, and timeouts, a missing CLI
      and malformed output stay errors.
- [x] 1.2 At the plain-data and fake-host `test/panel.test.mjs` seam, adapt the contributor's
      selection and menu tests and confirm fixed actions fail them. Integrate `stageWorkflows` in
      cards, detail, More and the controller guard. Verify default and empty-stage fallbacks, first
      available primary, no single-item More, matching destinations and rejected stale actions.
- [x] 1.3 In the same fake-host seam, pin Fast-forward and Continue prompts before integrating them:
      existing change, named skill, recorded goal, no new scaffold, no implementation, Continue
      stopping after one artefact, unsent current-chat drafts, new-chat launch and Apply-only
      worktrees. Do not adopt the PR's Project `Workflows` property.

## 2. Multi-column field groups

- [x] 2.1 At the fake-host `test/panel.test.mjs` seam, pin Goal and Labels side by side and
      top-aligned in a wide Change view, stacked at 360px, and Settings About and New change single
      column at default dialog width. Add the `.field-group` column rule to `panel/index.html`.
      Verify the tests pass, a multi-line goal still auto-sizes at column width and existing
      8px/16px spacing tests still pass.

## 3. Settings Workflows

- [x] 3.1 Revisit `test/service.test.mjs` with the real CLI in a disposable home: pin the actual
      effective profile read, saving core plus selected optionals as core/custom, update only with a
      usable root, and fresh installed-skills verification after update. Implement separate saved
      and verified outcomes for update failure, no-tools/no-skills exit-zero no-op and verification
      failure, without an init fallback. Extend `test/contracts.test.mjs` for used reply changes;
      retain mutation tracking and verify the focused cases pass.
- [x] 3.2 At the fake-host `test/panel.test.mjs` seam, pin section text, checkbox labels/order, all
      six core workflows checked and disabled, optional selection, unchanged tooltips and columns,
      and Apply's idle/difference rule against the actual saved effective set. Cover an external
      custom profile without core: core-inclusive draft, Apply enabled without edits, no
      configuration writes on open/close, and unchanged board union/fallback/guards. Replace the
      archive-dependent checkbox rule and verify passing tests.
- [x] 3.3 In the same seam, pin verified Apply success adding Verify without a listing reload,
      saved-but-not-installed limitation feedback with missing-skills guidance, failed verification
      without success, profile-write failure retaining the submitted draft after reconciliation, and
      lost-response reads without redispatch. Implement the outcomes and rerun the independent
      held-write, independent telemetry/read and replacement-context regression cases above.

## 4. Project skills alert and Sync

- [x] 4.1 Revisit `test/service.test.mjs` in a disposable home: retain dry-run decoding for in-sync,
      `global-skills`, project file counts, failures and malformed output. Pin Sync running update
      only, then freshly reading installed skills before success. Implement verified, still-missing
      and unverified outcomes, including zero/partial skills and an exit-zero empty-dry-run no-op
      with no tools configured; no init fallback. Update contracts as needed and verify passing
      focused tests.
- [x] 4.2 At the fake-host `test/panel.test.mjs` seam, pin Sync for zero or partially missing
      expected skills even with an empty dry run, using the actual saved profile rather than the
      Settings draft. Implement limitation feedback and retained guidance when update cannot
      install, and success only after fresh skills verification. Preserve Planning root alone,
      location/count wording, the 16px gap, the flag-hidden config note, retained reads,
      failure/lost-response guards and no listing reload. Verify those and the held-Sync
      Refresh/context regression cases pass.

## 5. Keep setup absent-root only

- [x] 5.1 At `test/service.test.mjs`, remove existing-root initialisation implementation and its
      installation/preservation tests. Pin refusal before writing for every existing root, including
      one without skills or a selected subfolder, and retain absent-root success, broken-link,
      context and uncertain-outcome guards. Restore absent-root-only setup and verify the focused
      cases pass, without backups, rollback or CLI-internal preflight.
- [x] 5.2 At the fake-host `test/panel.test.mjs` seam, remove existing-root setup visibility,
      confirmation copy and tests. Pin setup only for a confirmed absent root, refusal when a root
      appears before confirmation, and no setup for existing roots with zero/partial skills, broken
      links or no selected project. Keep ordinary absent-root setup and post-setup Sync/limitation
      guidance without forcing the profile or rerunning init; verify passing tests.

## 6. Integration and documentation

- [x] 6.1 Revisit `test/integration.test.mjs` for the revised profile and verified skill outcomes.
      Retain one extra `config list` per skills read, lazy dry-run retention and post-write
      invalidation, with no Apply/Sync listing reload or polling. Pin missing-skill Sync without
      init and absent-root-only setup, preserve scoped documents/workflows and independent race
      repairs, and verify the focused integration cases pass.
- [x] 6.2 Reconcile README workflow/setup guidance with locked core plus optional selection,
      absent-root-only setup, existing-root Sync and its no-tools/no-skills limitation. Read README
      and AGENTS.md against the specs, retaining the skills-only re-read after Apply/Sync and the
      initial setup board load; remove any existing-root setup promise.
- [x] 6.3 Resolve PR #14's same-path planning files against this change without overwriting it.
      Rebuild matching panel/status/service bundles, run `npm run check`, and validate with
      `openspec validate offer-profile-workflows --strict --no-interactive`. Inspect the diff for no
      manifest, permission, release-flag or CLI-installer changes.

## 7. Release acceptance

- [x] 7.1 Run the panel, integration and document suites in Chromium, Firefox and WebKit with their
      documented build prerequisites. Record revisions, commands, results and any unavailable
      coverage.
- [x] 7.2 Run the documented CLI 2.0 floor check, and check the dry-run decoding, Apply and Sync
      against OpenSpec 2.3.0 in a disposable home. Verify fresh installed-skills outcomes with zero
      and partial skills, including no-tools exit-zero/empty-dry-run limitations, no init repair,
      core-plus-optionals saves and external custom profiles without core. Record versions/results.
- [x] 7.3 Update and reinstall the candidate on the loopback development host, then Disable and
      Enable it. In disposable projects, verify locked core and optional selection, an external
      custom-no-core draft without writes on open/close, verified Apply/Sync success and limitation
      feedback with missing guidance retained. Check absent-root setup, no setup/init repair on
      existing roots, wide/narrow columns and tooltips. Record the revision and evidence; ask before
      creating real sessions or worktrees.
- [ ] 7.4 With approval, push a temporary testing branch following AGENTS.md and require passing
      Windows and macOS checks. Remove the temporary trigger and record the final run and revision.

Verification evidence for 6.3 and 7.1 to 7.3: [verification.md](verification.md). Task 7.4 is in
progress in the separate native-CI worktree; its approval is granted, but its results are not
covered here.

## Workflow follow-up

- Do not merge or approve PR #14, tag or publish without separate authority.
- Archive after acceptance and user dogfooding of the release candidate.
