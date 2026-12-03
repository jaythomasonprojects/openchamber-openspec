# Spec Delta

## MODIFIED Requirements

### Requirement: The board directs project setup to Settings

When the selected project has no OpenSpec root and nothing named `openspec` at its top level, the
board SHALL show a shared native top alert telling the user to open Settings to set it up, not a
setup button.

#### Scenario: Setup availability follows the existing root and context checks

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Settings SHALL offer `Set up OpenSpec` without a Project heading for that same absent-root state,
and for a usable root when the skills read finds no OpenSpec skills for the project or the server
account. When `openspec` exists but is not a usable root, the board SHALL show its existing error
instead and Settings SHALL NOT offer setup. With no selected project, Settings SHALL NOT offer
setup.

#### Scenario: Project without OpenSpec

- **WHEN** the selected project has no `openspec` folder
- **THEN** a native board alert directs the user to Settings
- **AND** Settings offers `Set up OpenSpec` without a Project heading

#### Scenario: Broken planning link

- **WHEN** the project's `openspec` is a dangling link
- **THEN** the board shows the planning error and Settings does not offer `Set up OpenSpec`

#### Scenario: An established planning root disappears

- **WHEN** a fresh listing confirms the root is absent while Project or Change is open
- **THEN** the obsolete planning scope and retained view are invalidated
- **AND** the board shows its setup alert, with setup available only through Settings

#### Scenario: Root without skills

- **WHEN** the project has a usable root and no OpenSpec skills are found
- **THEN** the board keeps its normal content and Settings offers `Set up OpenSpec`

## ADDED Requirements

### Requirement: Setup installs skills for an existing root

For a usable root without OpenSpec skills, the setup confirmation SHALL name the project folder and
state that it installs OpenCode skills for the saved workflows, may install them for the account,
and leaves the `openspec` folder unchanged. Confirming SHALL install them through the installed CLI,
then re-read skills. Existing safeguards and uncertain-outcome reconciliation SHALL apply.

#### Scenario: Install skills for a cloned project

- **WHEN** the user confirms setup for a cloned project whose root exists and no skills are found
- **THEN** the CLI installs OpenCode skills for the saved workflows without changing `openspec/`
- **AND** the board offers the workflows those skills provide and Settings no longer offers setup

#### Scenario: Root changes before confirming

- **WHEN** the root is removed or skills appear before the user confirms
- **THEN** setup is refused before writing and the confirmation dialog shows the error
