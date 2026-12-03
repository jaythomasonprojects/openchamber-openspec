# session-activity Specification

## Purpose

Show at a glance whether a chat session linked to a change is working, waiting for the user or has
failed, on its board card and in the change view.

## Requirements

### Requirement: Sessions link to changes through the extension's own items

A session SHALL count as linked to a change only when it carries the extension's item naming that
change in the same project, OpenSpec root and planning target. Workflows run in a new chat or new
worktree SHALL link their session. Prompts prepared in the current chat SHALL attach a removable
change item to the composer, which links the session when sent. The viewer SHALL NOT infer links
from titles or conversation content.

#### Scenario: Run in a new chat

- **WHEN** the user runs `apply` for `add-login` in a new chat
- **THEN** that session is linked to `add-login`

#### Scenario: Remove the attachment before sending

- **WHEN** the user prepares a prompt in the current chat, removes its change item and sends
- **THEN** that session is not linked to the change

### Requirement: Cards and the change view show a session icon

Each active card SHALL show a session icon at the right content edge of its title row, aligned with
the percentage and progress bar.

#### Scenario: Apply the cards and the change view show a session icon constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The title SHALL fill the remaining width and remain vertically centred within the card's
content-sized title row, up to two visible title lines. The row SHALL accommodate the native
activity button height without reserving two lines for a short title. It SHALL use the same SDK
small ghost activity button as Change, while Change SHALL retain its existing title-row geometry.
The card button slot SHALL remain reserved, invisible and non-focusable while idle, so activity
changes cannot alter wrapping or card height. No card-specific activity-button dimensions or margin
SHALL be added.

In the change view, the icon SHALL sit directly after the copy button, before the always-rightmost
stage badge, when a linked session is active. Showing or hiding it SHALL not move the stage badge.
The icon SHALL be a green play while a session is running or retrying, a yellow pause while one
waits for a question or permission answer, and a red alert after a session's last turn failed. With
no active linked session, nothing SHALL show.

#### Scenario: Running session

- **WHEN** a session linked to `improve-search` is running
- **THEN** its card shows a green play icon after the title and the change view shows it after Copy,
  with the stage badge still rightmost

#### Scenario: Idle

- **WHEN** every session linked to a change is idle
- **THEN** neither the card nor the change view shows an icon or any idle text
- **AND** the change view's stage badge stays in the same position
- **AND** the card keeps the same height and title wrapping as when its activity button is shown

### Requirement: The most urgent session state wins

When several sessions linked to one change qualify for an icon, the red alert SHALL take precedence
over the yellow pause, and the yellow pause over the green play.

#### Scenario: One running, one waiting

- **WHEN** one linked session is running and another waits for an answer
- **THEN** the change shows the yellow pause icon

### Requirement: The session icon names and opens the session

The session icon SHALL have a tooltip and accessible name stating the state and the session title.
Activating it SHALL open that session. The icon SHALL show no text beside it.

#### Scenario: Open a waiting session

- **WHEN** the user activates a yellow pause icon
- **THEN** the session waiting for an answer opens

### Requirement: Session icons follow live host updates

Session icons SHALL update from the host's session subscription for the selected project, without
refreshing the board or reading changes. A context change SHALL drop the previous project's
sessions.

#### Scenario: Session finishes

- **WHEN** a linked running session becomes idle
- **THEN** the green play icon disappears without a board reload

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
