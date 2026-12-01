# Spec Delta

## ADDED Requirements

### Requirement: Offer an OpenSpec attach dialog

The extension SHALL contribute an attach dialog with its own built page, so the composer's attach
menu lists it. On the phone it SHALL appear in the attach sheet and open full screen, because the
panel opts into the phone.

#### Scenario: Open from the composer

- **WHEN** the user chooses OpenSpec in the composer's attach menu
- **THEN** the host opens the OpenSpec attach dialog

### Requirement: List active changes the chat does not link

The dialog SHALL list the active changes in the current context's OpenSpec root and planning target
that the current chat does not link, ordered by task progress: some but not all tasks complete,
tasks exist but none complete, no tasks, then all tasks complete. A link SHALL count only with the
identity checks Work Status uses. Without a session, every active change SHALL be listed.

#### Scenario: Exclude a linked change

- **WHEN** the chat links `add-login` and `fix-search` is also active
- **THEN** the dialog lists `fix-search` but not `add-login`

#### Scenario: Link from another planning target

- **WHEN** the chat links `add-login` under a different root or planning target
- **THEN** `add-login` is still listed

### Requirement: Offer choices only after a successful read

The dialog SHALL read the scoped listing and the session's links when it opens and when the
directory or session changes, without polling. It SHALL show choices only after both reads succeed
with ready session coverage. Otherwise it SHALL show the reason and `Try again`.

#### Scenario: Coverage not ready

- **WHEN** the directory's session metadata is still loading
- **THEN** the dialog shows no choices and offers `Try again`

### Requirement: Search and keyboard

With more than one choice before filtering, the dialog SHALL offer `Search changes`, matching a
trimmed, case-insensitive name substring. It SHALL distinguish `No untracked changes.` from
`No matching changes.`. Arrow keys SHALL move from the search field through the list, and Enter
SHALL choose. Escape SHALL clear a non-empty search, wherever focus is, and otherwise close the
dialog.

#### Scenario: Escape from the list

- **WHEN** the user has typed a search and moved into the list, then presses Escape
- **THEN** the search clears and the dialog stays open
- **WHEN** the user presses Escape again
- **THEN** the dialog closes without attaching anything

### Requirement: Attach the board's change item

Choosing a change SHALL attach the board's own change item for it to the composer, then close the
dialog. Sending the message SHALL link the change to the chat through the host. A failed attach
SHALL show an error toast, keep the dialog open and not retry.

#### Scenario: Pick a change

- **WHEN** the user chooses `fix-search`
- **THEN** the composer gets the `fix-search` change item, the dialog closes, and once the message
  is sent Work Status tracks `fix-search`

### Requirement: Fit the phone

On a phone-sized coarse-pointer screen, the dialog SHALL fit the width without horizontal scrolling,
scroll the list rather than the page, use 44px choice rows and 16px search text.

#### Scenario: Many changes on a phone

- **WHEN** the dialog lists more changes than fit on a 360px-wide touch screen
- **THEN** the list scrolls within the dialog and each choice is at least 44px high
