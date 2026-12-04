# Proposal

## Why

OpenSpec decides which workflows an agent gets through a machine-wide profile, and `openspec update`
installs the matching skills. The board ignores that profile: core users see Verify and a false
missing-skill warning, configured Fast-forward and Continue are unreachable, and changing the
profile needs the CLI's terminal picker followed by `openspec update` in each project. Few users
manage workflows at all because there is no GUI for it.
[Issue #13](https://github.com/jaythomasonprojects/openchamber-openspec/issues/13) and Daniel's
[PR #14](https://github.com/jaythomasonprojects/openchamber-openspec/pull/14) fix the board half;
this change adopts that and adds the controls, superseding the `explore-skill-management` idea.

## What Changes

- Adopt PR #14's board behaviour: read the profile with the existing installed-skills read and offer
  a stage's workflows when the profile configures them or their skill is installed, including
  Fast-forward and Continue for Planning changes. Keep its fixed-set fallback and hide More when a
  stage has one action.
- Add a labelled `Workflows` group under Settings' `OpenSpec` section: one native checkbox per
  OpenSpec workflow, laid out in as many columns as fit, with descriptions in tooltips and an
  `Apply` button underneath. The six core workflows stay checked and locked; optional workflows are
  selectable. Apply saves core plus the selected optionals, then runs `openspec update` when the
  current project has a usable root. Opening or closing Settings never writes configuration, and an
  externally saved custom profile without core workflows remains authoritative for the board until
  Apply changes it.
- Finish Settings' presentation from the RC2 manual feedback: use peer `Extension`, `OpenSpec` and
  `About` sections beneath `Settings`, with no third heading level; keep Tooltips under Extension,
  telemetry and the labelled Workflows group under OpenSpec, and both version fields and the CLI
  update notice under About. Keep Apply's width stable through its busy state using the existing
  icon/spinner pattern. Shorten the Tooltips helper to `Show hints on hover.` Remove checkbox row
  movement through normal mount-container layout while retaining the SDK's native internal
  alignment.
- Keep `Set up OpenSpec` in Settings exclusive to projects without an OpenSpec root. Never run
  initialisation to repair missing skills in an existing root.
- Replace Project's `Skills` property and missing-skills alert with one alert that appears when the
  installed skills differ from the profile or the CLI version, with a `Sync` button that runs
  `openspec update` in that project, including when zero or only some expected skills are installed.
  Apply and Sync verify installed skills after updating. If no tools or skills are configured and
  update cannot install them, report that limitation and retain missing-skills guidance, without
  falling back to initialisation or claiming success. PR #14's `Workflows` property is not adopted:
  Settings shows the workflow controls.
- Let field groups flow into multiple columns on wide views, so Goal and Labels sit side by side and
  the workflow checkboxes use the available width.
- Leave installing or upgrading the OpenSpec CLI, choosing where skills are kept, and a Sync button
  in Settings out of scope.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: profile-aware stage actions, Fast-forward and Continue, and missing-skill
  guidance pointing to Project's sync alert.
- `extension-settings`: the Workflows group and Apply behaviour, two-level ownership sections, and
  concise Tooltips guidance.
- `project-setup`: post-setup missing-skills guidance points to Sync and explains its limitations,
  without forcing a different profile or initialising an existing root.
- `project-overview`: Planning root as the only property, and the skills sync alert with Sync.
- `viewer-layout`: Project's property order, multi-column field groups and consistent Settings
  heading/field rhythm.

## Impact

Builds on PR #14's service, contracts, panel and test changes, then extends the service with profile
writes, `openspec update`, its dry run and verified installed-skill outcomes. Apply writes the
server account's OpenSpec configuration; Apply and Sync update skills, which can affect other
projects; a repository that keeps its own skills gets rewritten skill files to commit. Each skills
read runs one extra `openspec config list` process, and opening Project runs one
`openspec update --dry-run`. No manifest capability, permission or dependency changes. CLI 2.0, the
supported floor, provides every command used. Profiles arrived in OpenSpec 1.2; PR #14's
null-profile fallback stays for CLIs that reject the read.

The reviewed PR head is `e0b25bce7211b01e99928c75594be4fa63f98282`; Windows CI passed and macOS
failed a Project-tab read-count assertion that the archived `fix-project-tab-read-baseline` change
has since addressed. Imported checked tasks from the PR are not evidence that the integrated
candidate passes.
