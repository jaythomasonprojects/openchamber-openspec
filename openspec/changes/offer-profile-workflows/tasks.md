# Tasks

Target 1.4.0. Integrate PR #14 first, then the Settings, Project and layout work. Real-CLI tests use
a disposable `HOME`/`XDG_CONFIG_HOME`; never change the developer's OpenSpec profile.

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

- [x] 3.1 At `test/service.test.mjs` with the real CLI in a disposable home, pin the profile in the
      Settings config read and the workflows write: core derivation for the core six, custom lists,
      `openspec update` run only with a usable root, a saved-but-update-failed reply, and `update`
      counted as a mutation for uncertain outcomes. Implement the service route and the
      checked-runner change; extend `test/contracts.test.mjs` for the new replies.
- [x] 3.2 At the fake-host `test/panel.test.mjs` seam, pin the Workflows section: section text,
      checkbox labels and order, core checked state, tooltips, Sync specs forced by either archive
      workflow, multiple columns at default width, Apply enabled only for a changed set and while
      idle. Implement the section with SDK checkboxes and button. Verify passing tests.
- [x] 3.3 In the same seam, pin Apply outcomes: success toast and skills re-read that adds Verify to
      board actions without a listing reload, profile-write failure keeping the draft, update
      failure toast after saving, and a lost response re-read without dispatching again. Implement
      them and verify passing tests.

## 4. Project skills alert and Sync

- [x] 4.1 At `test/service.test.mjs` with the real CLI in a disposable home, pin the dry-run check:
      in sync, account skills out of date (`global-skills` note), a project with its own skills
      (project file count), failures and malformed output as errors. Pin Sync running
      `openspec update` in the project. Implement both routes and their contracts.
- [x] 4.2 At the fake-host `test/panel.test.mjs` seam, pin Project with only Planning root, the
      alert states (no skills found with no Sync, out of sync with Sync and its location wording,
      absent when in sync), the 16px gap, retained and discarded reads, and Sync success, failure
      and lost responses. Replace the Skills property and `skillGuidance`'s core text, keeping the
      flag-hidden custom config note. Verify passing tests.

## 5. Setup on an existing root

- [x] 5.1 At `test/service.test.mjs` with the real CLI in a disposable home, pin setup on a usable
      root without skills: it installs skills without changing repository files, and refuses before
      writing when skills appear or the root changes. Implement the service change.
- [x] 5.2 At the fake-host `test/panel.test.mjs` seam, pin Settings offering `Set up OpenSpec` for a
      root without skills and not for one with skills, the existing-root confirmation copy, and the
      skills re-read after success. Implement and verify passing tests.

## 6. Integration and documentation

- [x] 6.1 Pin the profile in `test/integration.test.mjs` as the contributor does. Verify one extra
      `config list` per skills read, one dry run per Project open in a context, no new board listing
      loads or polling, and preserved scoped documents and workflows.
- [x] 6.2 Update AGENTS.md's board-load constraint with the skills re-read after Apply, Sync and
      setup. Replace README setup steps 2 and 3 with choosing workflows and setting up from
      Settings. Verify by reading both against the specs.
- [ ] 6.3 Resolve PR #14's same-path planning files against this change without overwriting it.
      Rebuild matching panel/status/service bundles, run `npm run check`, and validate with
      `openspec validate offer-profile-workflows --strict --no-interactive`. Inspect the diff for no
      manifest, permission, release-flag or CLI-installer changes.

## 7. Release acceptance

- [ ] 7.1 Run the panel, integration and document suites in Chromium, Firefox and WebKit with their
      documented build prerequisites. Record revisions, commands, results and any unavailable
      coverage.
- [ ] 7.2 Run the documented CLI 2.0 floor check, and check the dry-run decoding, Apply and Sync
      against OpenSpec 2.3.0 in a disposable home. Record versions and results.
- [ ] 7.3 Update and reinstall the candidate on the loopback development host, then Disable and
      Enable it. In a disposable project, verify Apply adding Verify, the Project alert and Sync,
      setup for a cloned root without skills, column layouts at wide and narrow widths, and
      tooltips. Ask before creating real sessions or worktrees.
- [ ] 7.4 With approval, push a temporary testing branch following AGENTS.md and require passing
      Windows and macOS checks. Remove the temporary trigger and record the final run and revision.

## Workflow follow-up

- Do not merge or approve PR #14, tag or publish without separate authority.
- Archive after acceptance and user dogfooding of the release candidate.
