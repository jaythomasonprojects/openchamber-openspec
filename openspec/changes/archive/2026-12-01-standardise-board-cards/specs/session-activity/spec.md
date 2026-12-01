# Spec Delta

## MODIFIED Requirements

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
