# Spec Delta

## MODIFIED Requirements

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
