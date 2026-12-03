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
- Add a `Workflows` section to Settings: one native checkbox per OpenSpec workflow, laid out in as
  many columns as fit, with descriptions in tooltips and an `Apply` button underneath. Apply saves
  the profile, then runs `openspec update` in the current project, which also refreshes skills kept
  for the machine where the CLI keeps them there.
- Extend `Set up OpenSpec` in Settings to a project that has an OpenSpec root but no OpenSpec
  skills, such as a fresh clone on a new machine.
- Replace Project's `Skills` property and missing-skills alert with one alert that appears when the
  installed skills differ from the profile or the CLI version, with a `Sync` button that runs
  `openspec update` in that project. When no OpenSpec skills are found, the alert directs the user
  to Settings to set up. PR #14's `Workflows` property is not adopted: Settings shows the profile.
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
- `extension-settings`: the `Workflows` section and its Apply behaviour.
- `project-setup`: Settings offers setup for an existing root without OpenSpec skills.
- `project-overview`: Planning root as the only property, and the skills sync alert with Sync.
- `viewer-layout`: Project's property order and multi-column field groups.

## Impact

Builds on PR #14's service, contracts, panel and test changes, then extends the service with profile
writes, `openspec update`, its dry run and setup on an existing root. Apply and Sync write the
server account's OpenSpec configuration and skills, which affects every project that account opens;
a repository that keeps its own skills gets rewritten skill files to commit. Each skills read runs
one extra `openspec config list` process, and opening Project runs one `openspec update --dry-run`.
No manifest capability, permission or dependency changes. CLI 2.0, the supported floor, provides
every command used. Profiles arrived in OpenSpec 1.2; PR #14's null-profile fallback stays for CLIs
that reject the read.

The reviewed PR head is `e0b25bce7211b01e99928c75594be4fa63f98282`; Windows CI passed and macOS
failed a Project-tab read-count assertion that the archived `fix-project-tab-read-baseline` change
has since addressed. Imported checked tasks from the PR are not evidence that the integrated
candidate passes.
