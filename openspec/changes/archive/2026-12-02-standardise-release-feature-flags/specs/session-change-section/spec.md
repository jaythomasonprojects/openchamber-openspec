# Spec Delta

## MODIFIED Requirements

### Requirement: Contribute a project-gated Work Status section

When the Work Status release flag is enabled, the extension SHALL contribute `OpenSpec` only when a
project is open. It SHALL follow the shown session and rebuild from current scoped data when
reopened. Session/project replacement SHALL invalidate old responses and mounted rows. When
disabled, it SHALL contribute no section or chooser entry. All other requirements in this capability
SHALL apply only when Work Status is enabled.

#### Scenario: Switch sessions

- **WHEN** Work Status is enabled and another session opens while it remains mounted
- **THEN** the section follows that session and ignores late responses for its predecessor

#### Scenario: Work Status disabled for 1.3.0

- **WHEN** the 1.3.0 extension with Work Status disabled is installed or updated
- **THEN** neither its section nor its section chooser entry is available
- **AND** the retained section implementation is not treated as reviewed or accepted
