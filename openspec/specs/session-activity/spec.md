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

Board and Compact cards SHALL place native session activity beside the left-aligned name. Without
qualifying activity, Board/List/Compact SHALL show a neutral hollow cue as passive content, not a
session button, tab stop or task-progress ring. Change SHALL retain its existing title-row geometry
and no idle cue. Work Status SHALL retain its existing indicator and release flag.

#### Scenario: Apply the cards and the change view show a session icon constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The Board title SHALL use remaining width and remain vertically centred with its ordinary native
small ghost activity button or matching passive slot. Full Board titles SHALL retain up to two
visible lines without reserving two lines for a short title; Compact names SHALL truncate as needed.
Passive and active slots SHALL preserve alignment and ordinary title wrapping without a
card-specific activity-button size or margin override. Coarse-pointer controls SHALL retain at least
44×44px targets and grow with user text.

Change's icon SHALL remain directly after Copy and before its always-rightmost stage badge. Showing
or hiding activity SHALL NOT move that badge. Running/retrying SHALL use green play,
waiting-question/permission SHALL use yellow pause, and the failed outcome SHALL use the existing
red filled-square button. The representative-session scope, urgency, identity, tooltip and live
updates SHALL remain unchanged. Passive cues SHALL have no click handler or button semantics and
SHALL NOT imply that a change has no tasks.

#### Scenario: Running session

- **WHEN** a session linked to a change is running
- **THEN** Board/List/Compact show its native green play button beside the name
- **AND** activating it opens the existing representative session, independently of Change
  navigation
- **AND** Change still places activity after Copy with its stage badge rightmost

#### Scenario: Idle

- **WHEN** every linked session is idle or there is no qualifying current session activity
- **THEN** Board/List/Compact show the passive hollow cue without an idle button or keyboard stop
- **AND** taskful and taskless changes use the same passive activity meaning
- **AND** Change still shows no idle icon or idle text and keeps its stage badge position
- **AND** the Board slot retains ordinary active/passive name alignment and height

#### Scenario: Activity remains independent of progress

- **WHEN** a taskless change has a waiting session or a partially complete change has no activity
- **THEN** waiting still uses its native pause button and inactivity still uses the passive cue
- **AND** neither activity choice invents progress or changes exact task/artefact counts
- **AND** no activity border or progress ring is added

#### Scenario: Archived change

- **WHEN** an archived change appears in List, Board or Compact
- **THEN** no session-opening or workflow target is offered
- **AND** its name still opens the existing read-only Change view

#### Scenario: Preserve Change and Work Status

- **WHEN** the selected card mode, theme or session activity changes
- **THEN** Change retains its existing title-row controls and idle behaviour
- **AND** Work Status retains its shared indicator and disabled release scope
- **AND** no new subscription or Board read is introduced by presentation changes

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
