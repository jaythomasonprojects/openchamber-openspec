# Spec Delta

## MODIFIED Requirements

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
