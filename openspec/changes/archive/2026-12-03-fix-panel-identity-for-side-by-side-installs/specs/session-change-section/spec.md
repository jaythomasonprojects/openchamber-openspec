# Spec Delta

## ADDED Requirements

### Requirement: Board navigation targets the section's own installation

When Work Status is enabled, its Open board and change-opening actions SHALL reveal the panel
declared by that installation. A renamed installation SHALL NOT open the default release panel.
Existing context checks and consume-once selection handoff SHALL remain unchanged. This requirement
SHALL NOT enable the section while its release flag is false.

#### Scenario: Open a renamed installation's board

- **WHEN** an enabled Work Status section belongs to a renamed installation and Open board is
  activated
- **THEN** the host opens that installation's board

#### Scenario: Open a change through a renamed section

- **WHEN** an enabled renamed section opens a live tracked change
- **THEN** its existing scoped request is handed to its own board
- **AND** navigation to another installation is not used as recovery

#### Scenario: Work Status remains disabled

- **WHEN** the release build has Work Status disabled
- **THEN** correcting the retained navigation contributes no section or chooser entry
