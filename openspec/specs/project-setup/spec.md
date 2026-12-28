# project-setup Specification

## Purpose

Let users set up OpenSpec and install OpenCode skills through the installed CLI, from Settings.

## Requirements

### Requirement: The board directs project setup to Settings

When the selected project has no OpenSpec root and nothing named `openspec` at its top level, the
board SHALL show a shared native top alert telling the user to open Settings to set it up, not a
setup button.

#### Scenario: Setup availability follows the existing root and context checks

- **WHEN** the board cannot resolve a usable OpenSpec setup
- **THEN** Settings offers `Set up OpenSpec` without a Project heading only for the absent-root state
- **AND** a present but unusable setup produces a Board error alert that gives the available reason
  and keeps Refresh available
- **AND** Settings does not offer setup for a present path or when no project is selected

#### Scenario: Project without OpenSpec

- **WHEN** the selected project has no `openspec` folder, on load or Refresh
- **THEN** a native board alert directs the user to Settings without a setup toast
- **AND** Settings offers `Set up OpenSpec` without a Project heading

#### Scenario: Broken planning link

- **WHEN** the project's `openspec` is a dangling link
- **THEN** the Board shows the planning error inline without issuing a toast for that same error
- **AND** Settings does not offer `Set up OpenSpec`

#### Scenario: An established planning root disappears

- **WHEN** a fresh listing confirms the root is absent while Project or Change is open
- **THEN** the obsolete planning scope and retained view are invalidated
- **AND** the board shows its setup alert, with setup available only through Settings

#### Scenario: Recover after correcting the setup

- **WHEN** a present but unusable setup becomes usable and the Board is refreshed successfully
- **THEN** the setup error clears and the new Board result is available

### Requirement: Setup is confirmed before anything is written

Activating `Set up OpenSpec` SHALL close Settings and open the existing confirmation dialog that
names the project folder and states that it creates an `openspec` folder with a config file, a
changes folder and a specs folder, and installs OpenCode skills. It SHALL state that the CLI may
install skills for the account. The dialog SHALL offer `Cancel` and `Set up` and support Escape.
Nothing SHALL be written before `Set up`. A context change SHALL invalidate an open dialog.

#### Scenario: Cancel setup

- **WHEN** the user opens the dialog and activates `Cancel` or presses Escape
- **THEN** the dialog closes and the project is unchanged

#### Scenario: Context changes while confirming

- **WHEN** the selected project changes while the dialog is open
- **THEN** the dialog cannot set up either project

### Requirement: Confirmed setup initialises OpenSpec and installs OpenCode skills

Confirming SHALL initialise OpenSpec in the originating project and install OpenCode skills through
the installed CLI, then reload the board. Existing path/context safeguards and uncertain-outcome
reconciliation SHALL remain unchanged.

#### Scenario: Set up a project

- **WHEN** the user confirms setup for a project without OpenSpec
- **THEN** the project gains `openspec/`, the CLI installs its selected OpenCode skills, and the
  board shows its empty state for a project with no changes
- **AND** the CLI controls skill location, including account-wide installation where supported

#### Scenario: Setup is rejected before writing

- **WHEN** setup reports an error before writing
- **THEN** the confirmation dialog shows the error and setup is not retried automatically

#### Scenario: Setup outcome unknown

- **WHEN** the setup response is lost after dispatch
- **THEN** the viewer reads a fresh listing for the original project and does not dispatch setup
  again

### Requirement: Missing skills are explained after setup

After setup, Project SHALL use the profile-aware skills alert defined in `project-overview`,
offering Sync for missing skills and explaining when update cannot install them. Setup SHALL NOT
force a different CLI profile or run another installation. Missing skills SHALL NOT authorise
initialising an existing root; the absent-root, broken-link and context safeguards SHALL remain
unchanged.

#### Scenario: The installed profile omits a workflow

- **WHEN** setup succeeds but the CLI profile omits a workflow such as Verify
- **THEN** Project does not report that unconfigured workflow alone as a missing skill
- **AND** available workflow actions remain enabled

#### Scenario: Expected skills remain missing after setup

- **WHEN** skill discovery after setup finds zero or only some expected skills installed
- **THEN** Project reports the missing skills and offers Sync, not another setup
- **AND** if update cannot install them because no tools or skills are configured, guidance explains
  the limitation and remains visible without an initialisation fallback
