# Spec Delta

## MODIFIED Requirements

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
