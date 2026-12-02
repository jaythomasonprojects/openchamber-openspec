# release-feature-flags Specification

## Purpose

Select unfinished features for a release without deleting their implementations or introducing
runtime configuration, while keeping UI availability and verification expectations consistent.

## Requirements

### Requirement: Maintainers select release features explicitly

The extension SHALL use one shared set of maintainer-controlled boolean release flags for Board
filtering, Project authoring and Work Status. True SHALL mean available and false SHALL mean hidden.
All three SHALL be false for 1.3.0. Flags SHALL change through source edits and rebuilding, not
runtime settings or release-target labels.

#### Scenario: Prepare 1.3.0

- **WHEN** the 1.3.0 release is prepared
- **THEN** Board filtering, Project authoring and Work Status are all selected as disabled
- **AND** their source implementations remain in the repository

#### Scenario: Reach a planned release target

- **WHEN** a feature's target version is reached or its planning label changes
- **THEN** its release flag remains unchanged until explicitly edited

### Requirement: Disabled features omit their UI without disabling shared behaviour

Disabled feature controls and menus SHALL be absent from supported UI entry points, including
keyboard navigation and the accessibility tree. Shared board activity, session links, normal
workflows and read-only Project documents SHALL remain available. Release flags SHALL NOT require
removing retained back-end functionality or adding a general back-end shutdown mechanism.

#### Scenario: Open the board and Project with unfinished features disabled

- **WHEN** the board and Project page open with Board filtering and Project authoring disabled
- **THEN** Filter and authoring controls and menus are absent
- **AND** search, collapse controls, normal change workflows and read-only Config/Specs remain
  usable
- **AND** shared session links and board activity retain their existing behaviour

### Requirement: Host contributions match release selection

A disabled Work Status feature SHALL have no host contribution, section or section chooser entry. An
enabled Work Status feature SHALL have its valid project-gated contribution. Verification SHALL fail
when the installed manifest's contribution presence disagrees with the release flag, including when
feature behaviour tests are skipped.

#### Scenario: Install with Work Status disabled

- **WHEN** an extension version with Work Status disabled is installed or updated
- **THEN** the host has no OpenSpec Work Status section or chooser entry to load
- **AND** hiding only the section body is not sufficient

#### Scenario: Manifest and selection disagree

- **WHEN** contribution presence differs from the selected Work Status flag
- **THEN** the manifest consistency check fails rather than treating the feature as verified

### Requirement: Feature-dependent tests follow the shared flags

Tests that require an enabled feature's UI SHALL be retained and skipped with a named reason when
that feature is disabled. Enabling its flag SHALL make those tests eligible without editing their
skip declarations. Disabled-state checks, manifest consistency and shared behaviour or back-end
safety tests SHALL remain active; mixed tests SHALL retain their independent coverage.

#### Scenario: Run tests for a disabled feature

- **WHEN** the normal test command encounters a test requiring disabled feature UI
- **THEN** it reports a skip naming that feature instead of running or deleting the test
- **AND** the skip is not reported as evidence that the disabled implementation works

#### Scenario: Make a feature eligible for validation

- **WHEN** a maintainer enables a feature and rebuilds
- **THEN** its feature-dependent tests are no longer skipped solely because of that release flag
- **AND** unrelated disabled features remain skipped

#### Scenario: Integration also covers enabled shared functionality

- **WHEN** an integration test covers the board and a disabled Work Status section
- **THEN** only its Work Status-dependent portion is reported skipped
- **AND** the board and read-only Project coverage still execute

### Requirement: Re-enabling requires review rather than a target version

The release process SHALL require explicit review and acceptance before shipping a retained feature.
Re-enabling SHALL include rebuilding, running its restored applicable tests and reviewing its
visible behaviour. For Work Status it SHALL also include restoring the manifest contribution.
Passing disabled-release checks SHALL NOT count as acceptance of enabled behaviour.

#### Scenario: Consider shipping retained Work Status

- **WHEN** Work Status is considered for a later release
- **THEN** the flag, contribution, applicable tests and visible behaviour are reviewed together
- **AND** neither its target version nor historical test results alone enable or accept it
