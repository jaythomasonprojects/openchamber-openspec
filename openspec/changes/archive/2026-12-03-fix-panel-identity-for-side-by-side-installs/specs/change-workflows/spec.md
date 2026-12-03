# Spec Delta

## ADDED Requirements

### Requirement: Project and bulk workflow references identify their installation

Project-workflow and Archive all session references SHALL identify the panel declared by the
installation that launched them. Renaming an installation SHALL NOT change the referenced project
scope, workflow prompt, launch destination or partial-outcome behaviour.

#### Scenario: Archive from a renamed installation

- **WHEN** a user confirms Archive all in a deliberately renamed installation
- **THEN** the created session's extension reference identifies that installation
- **AND** the current draft, selected session and board remain preserved as required by the bulk
  workflow

#### Scenario: Retained project workflow reference

- **WHEN** project authoring is enabled in a separately accepted build and launches a project
  workflow
- **THEN** its session reference identifies that build's declared panel
- **AND** this identity fix does not itself enable project authoring
