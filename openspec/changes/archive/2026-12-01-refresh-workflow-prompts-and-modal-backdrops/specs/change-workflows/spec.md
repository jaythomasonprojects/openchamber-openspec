# Spec Delta

## ADDED Requirements

### Requirement: Workflow prompts explicitly request skill invocation

Every generated workflow prompt SHALL ask the agent in ordinary prose to load and invoke the named
OpenSpec skill through its skill tool. The extension SHALL preserve user goal text, workflow
guidance, change identity, destinations and approval boundaries, and SHALL request rather than claim
invocation.

#### Scenario: Keep invocation independent of host injection

- **WHEN** the extension generates a workflow instruction
- **THEN** it uses bare skill names, not slash commands or dollar-prefixed mentions
- **AND** it asks for invocation before the workflow without relying on host skill injection
- **AND** it does not claim that the skill was loaded

#### Scenario: Prepare a per-change workflow

- **WHEN** a user prepares Explore, Propose, Apply, Verify or Archive in the current chat
- **THEN** the editable, unsent prompt explicitly requests loading and invoking `openspec-explore`,
  `openspec-propose`, `openspec-apply-change`, `openspec-verify-change` or `openspec-archive-change`
  respectively through the agent's skill tool
- **AND** the generated workflow instruction uses neither a slash command nor a dollar mention
- **AND** the existing change-specific guidance and recorded goal or progress remain present

#### Scenario: Apply in a new worktree

- **WHEN** a user explicitly chooses new-worktree Apply
- **THEN** the submitted first message contains the same ordinary Apply prompt used for current-chat
  preparation, including the explicit request to invoke `openspec-apply-change`
- **AND** skill invocation does not depend on composer processing

#### Scenario: Archive completed changes in bulk

- **WHEN** a user confirms archive all
- **THEN** the submitted prompt explicitly requests loading and invoking `openspec-archive-change`
  through the agent's skill tool for qualifying changes sequentially
- **AND** fresh completion checks, skips, spec-sync assessment, user choices and reporting remain
  required
