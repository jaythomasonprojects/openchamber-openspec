# Spec Delta

## ADDED Requirements

### Requirement: Resolve the originating registered project

Workflow launches and Work Status SHALL resolve the current checkout to its exact registered
project root when there is one. Otherwise they SHALL require a unique worktree owner across all
registered projects, without exhausting the host's subscription capacity. Incomplete worktree
inspection SHALL NOT count as empty.

#### Scenario: Registered project root

- **WHEN** the checkout matches exactly one registered project root
- **THEN** that project is selected without consulting other projects' worktree lists

#### Scenario: Worktree in a large workspace

- **WHEN** Work Status opens on a worktree owned by the last of 105 registered projects whose
  worktree lists are initially loading
- **THEN** Work Status resolves the owning project within the host's 32-subscription limit
- **AND** temporary discovery subscriptions are released and Work Status continues tracking
  the current chat

#### Scenario: Ownership is ambiguous or unconfirmed

- **WHEN** multiple projects claim the checkout as a worktree, or a required worktree read fails
  or times out
- **THEN** neither a new chat nor a new worktree is requested
