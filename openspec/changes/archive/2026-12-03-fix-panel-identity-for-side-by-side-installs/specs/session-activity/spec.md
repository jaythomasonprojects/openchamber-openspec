# Spec Delta

## ADDED Requirements

### Requirement: Change items identify their own installation

Every change item attached to a composer or supplied to a new workflow session SHALL identify the
panel declared by the installation that created it. A deliberately renamed installation SHALL NOT
identify the release installation instead. The default installation's identity SHALL remain
unchanged.

#### Scenario: Attach from a renamed installation

- **WHEN** a user prepares a change workflow in an installation built with a different panel
  identity
- **THEN** its attached change item identifies that installation
- **AND** the change name, project, checkout, root, planning target and active collection remain
  unchanged

#### Scenario: Start a change session

- **WHEN** the renamed installation starts a workflow in a new chat or an Apply worktree
- **THEN** the session's change item uses that installation's identity
- **AND** the normal destination, first-message and scope rules still apply

#### Scenario: Use the default installation

- **WHEN** the manifest's panel identity has not been changed
- **THEN** change items retain the default installation's identity
