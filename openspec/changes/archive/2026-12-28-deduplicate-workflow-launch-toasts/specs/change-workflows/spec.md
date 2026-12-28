# Spec Delta

## MODIFIED Requirements

### Requirement: Launch one context-bound archive session

Archive all SHALL launch from the confirmed context and rely on OpenChamber for clean-success
feedback.

#### Scenario: Apply the archive launch constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Confirmation SHALL create one new session in the originating selected project/worktree without
creating a worktree, submit the bulk prompt as its first message and preserve the current
board/page, session selection and composer draft. The extension SHALL reject an obsolete
confirmation if its directory or OpenSpec context changed before dispatch. Repeated activation
during a pending launch SHALL NOT create another session. Late responses SHALL NOT cause navigation,
redispatch or extension feedback in a replacement context. For a fully successful launch,
OpenChamber's success toast SHALL be the only success toast. Launch feedback SHALL NOT claim that
any changes have already been archived. Board content SHALL continue to update only through
existing initial/context loads and explicit Refresh, not polling or agent completion events.

#### Scenario: Submit while preserving the board

- **WHEN** the user confirms in the unchanged originating context
- **THEN** one session is created there with the submitted bulk archive prompt
- **AND** the board stays open and the current draft and selected session remain unchanged
- **AND** a fully successful launch shows one host success toast and no extension success toast

#### Scenario: Context changes or repeated clicks

- **WHEN** the context changes before confirmation, or the user repeats a pending launch
- **THEN** no additional session is created from that confirmation or repeated activation
- **AND** a response after unrelated navigation does not navigate back or replay the launch

#### Scenario: Launch succeeds only in part or its result is unknown

- **WHEN** a prompt fails to submit, its workflow reference cannot be saved, the launch is refused
  or its outcome is uncertain
- **THEN** the extension preserves distinct, actionable feedback for that outcome according to the
  partial and uncertain launch rules

## ADDED Requirements

### Requirement: Avoid duplicate ordinary launch confirmations

For ordinary New chat and New worktree launches, the extension SHALL omit a confirmation when the
host already confirms the same outcome. It SHALL retain useful feedback for outcomes the host does
not confirm, including distinct prompt, worktree, linking and navigation results when applicable.

#### Scenario: Host confirms the same launch outcome

- **WHEN** New chat or New worktree completes and the host confirms an outcome with its own toast
- **THEN** the extension does not issue another toast confirming that same outcome

#### Scenario: Host confirms creation but leaves a distinct outcome unreported

- **WHEN** the host reports creation but gives no useful prompt, linking or navigation feedback
- **THEN** the extension retains applicable feedback for that distinct outcome
- **AND** it does not imply that a failed, partial or uncertain launch fully succeeded
