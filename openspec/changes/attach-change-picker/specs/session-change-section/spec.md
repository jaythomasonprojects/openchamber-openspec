# Spec Delta

## MODIFIED Requirements

### Requirement: Remove manual tracking and workflows

The section SHALL have no Track/Untrack UI, picker, saved manual-list precedence, workflow buttons,
workflow menus, inline creation forms, row disclosures or Collapse/Expand all controls. It SHALL not
read, write or delete legacy manual-tracking storage. Existing keys SHALL remain untouched and
ignored. The board's own workflows, creation and stage-collapse controls remain outside this change.
Linking happens outside the section, through workflows or the composer's OpenSpec attach dialog, and
the host's context sources remove a link.

#### Scenario: Legacy manual list

- **WHEN** a session has an old saved list different from its current automatic link
- **THEN** the section uses automatic tracking and does not access the saved list

#### Scenario: No matching change

- **WHEN** no automatic change link or exact worktree fallback exists
- **THEN** the section is empty, with no control to add a manual link

#### Scenario: Change attached from the composer

- **WHEN** the user attaches `add-login` from the composer's attach dialog to a chat with no other
  change link, and sends the message
- **THEN** the section shows `add-login` as an automatic link

#### Scenario: Second change attached from the composer

- **WHEN** the chat already links `fix-search` and the user attaches and sends `add-login`
- **THEN** the chat links both, and the section still shows only the first valid link, `fix-search`
