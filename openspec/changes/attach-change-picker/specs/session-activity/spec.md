# Spec Delta

## MODIFIED Requirements

### Requirement: Sessions link to changes through the extension's own items

A session SHALL count as linked to a change only when it carries the extension's item naming that
change in the same project, OpenSpec root and planning target. Workflows run in a new chat or new
worktree SHALL link their session. Prompts prepared in the current chat, and changes chosen in the
composer's OpenSpec attach dialog, SHALL attach a removable change item to the composer, which links
the session when sent. The viewer SHALL NOT infer links from titles or conversation content.

#### Scenario: Run in a new chat

- **WHEN** the user runs `apply` for `add-login` in a new chat
- **THEN** that session is linked to `add-login`

#### Scenario: Remove the attachment before sending

- **WHEN** the user prepares a prompt in the current chat, removes its change item and sends
- **THEN** that session is not linked to the change

#### Scenario: Attach from the composer

- **WHEN** the user chooses `add-login` in the OpenSpec attach dialog and sends the message
- **THEN** that session is linked to `add-login`
