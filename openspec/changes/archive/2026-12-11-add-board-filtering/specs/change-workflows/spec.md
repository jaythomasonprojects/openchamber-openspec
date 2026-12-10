# Spec Delta

## MODIFIED Requirements

### Requirement: Confirm bulk archiving from the board

The board SHALL offer `Archive all` immediately before `New change` at the right end of its bottom
bar, using a native secondary button, an archive icon and the same small control size.

#### Scenario: Apply the confirm bulk archiving from the board constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL target completed active changes across the board, independently of text search and label
filtering. The action SHALL be disabled without a resolved OpenSpec context, while the board is
loading, when no available Complete change is known, or while a launch is pending. Activation SHALL
open an accessible confirmation dialogue explaining that it creates a new session and submits a
prompt, skips unfinished changes and leaves the board open. Controls SHALL be labelled `Cancel` and
`Start archiving`. Cancellation, including Escape, SHALL create no session and submit no prompt.

#### Scenario: Confirm or cancel

- **WHEN** the user activates `Archive all`
- **THEN** the dialogue opens without creating a session or submitting a prompt
- **AND** only `Start archiving` authorises the launch; `Cancel` or Escape dismisses it without
  effects

#### Scenario: Filtered or empty board

- **WHEN** search or a label condition hides a completed change
- **THEN** neither restriction narrows the bulk operation
- **AND** a board without any available Complete change has a disabled `Archive all` action
