# session-activity Specification

## Purpose

Show at a glance whether a chat session linked to a change is working, waiting for the user or has
failed, on its board card and in the change view.

## Requirements

### Requirement: Sessions link to changes through the extension's own items

A session SHALL be linked only by this installation's exact new-format item. New workflow chats and
worktrees SHALL link in the destination context. A current-chat workflow SHALL use the same owned
link as Track after the host accepts the unsent draft and the chat and change are revalidated.
Neither action SHALL send or attach a composer link. Earlier formats SHALL remain intact and outside
tracking.

#### Scenario: Run in a new chat

- **WHEN** the user runs `apply` for `add-login` in a new chat
- **THEN** that session is linked to `add-login`

#### Scenario: Prepare or discard a current-chat draft

- **WHEN** the user prepares a current-chat workflow draft for an active change
- **THEN** the composer remains editable and unsent and the exact owned link is visible before Send
- **AND** sending, replacing or discarding the draft leaves that link unchanged
- **AND** repeating preparation does not duplicate or replace an existing exact link
- **AND** Untrack can remove it without changing the draft

#### Scenario: Remove the attachment before sending

- **WHEN** the user removes a separate composer attachment from a prepared draft before sending
- **THEN** removing it leaves the already persisted change link unchanged

#### Scenario: Preparation and tracking have separate outcomes

- **WHEN** the host rejects draft preparation or the originating context retires before tracking
- **THEN** no tracking mutation is dispatched
- **WHEN** draft preparation is accepted but tracking fails
- **THEN** the draft remains editable and the tracking failure is reported separately
- **AND** an uncertain write is checked against the originating chat without automatically retrying

#### Scenario: Track without sending

- **WHEN** Track succeeds for an active change in the current existing chat
- **THEN** its persisted link is visible without sending a message
- **AND** the link identifies the current installation and exact change context

### Requirement: Cards and the change view show a session icon

Board, List and Compact SHALL retain their native outline activity slot beside the name. Qualifying
activity SHALL open the representative session; otherwise the slot SHALL offer Track for the current
chat using a neutral chain-link icon. Change SHALL retain its title-row geometry and no idle cue.
Work Status SHALL use its separately specified passive current-chat icon and release gate.

#### Scenario: Apply the cards and the change view show a session icon constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The Board title SHALL use remaining width and remain vertically centred with its ordinary native
small outline activity or Track button. Full Board titles SHALL retain up to two visible lines
without reserving two lines for a short title; Compact names SHALL truncate as needed. Idle and
active states SHALL preserve alignment and ordinary title wrapping without a card-specific button
size or margin override. Coarse-pointer interactive controls SHALL retain at least 44×44px targets
and grow with user text.

Change's activity icon SHALL remain directly after Copy and before its always-rightmost stage badge.
Showing or hiding activity SHALL NOT move that badge. Running/retrying SHALL use green play,
waiting-question/permission SHALL use yellow pause, and failure SHALL use the red filled-square
button. Representative-session scope, urgency, identity, tooltips and live updates SHALL remain
unchanged. Track SHALL NOT imply tasklessness, completion or that work has started.

#### Scenario: Running session

- **WHEN** a session linked to a change is running
- **THEN** Board/List/Compact show its native outline green play button beside the name
- **AND** activating it opens the existing representative session, independently of Change
  navigation
- **AND** Change still places activity after Copy with its stage badge rightmost

#### Scenario: Idle

- **WHEN** every linked session is idle or there is no qualifying current session activity
- **THEN** Board/List/Compact offer Track in the existing slot instead of the disabled idle dash
- **AND** Track is actionable only with an existing chat and a ready matching change context
- **AND** taskful and taskless changes have the same tracking behaviour
- **AND** Change still shows no idle icon or idle text and keeps its stage badge position
- **AND** the Board button retains ordinary active/idle name alignment and height

#### Scenario: Activity remains independent of progress

- **WHEN** a taskless change has a waiting session or a partially complete change has no activity
- **THEN** waiting uses its native pause button and the inactive slot offers Track
- **AND** neither choice invents progress or changes exact task/artefact counts
- **AND** the outline belongs only to the button, not an activity-dependent card or progress border
- **AND** no progress ring is added

#### Scenario: Archived change

- **WHEN** an archived change appears in List, Board or Compact
- **THEN** no activity button, idle placeholder, Track, Untrack or workflow target is offered
- **AND** its name still opens the existing read-only Change view

#### Scenario: Preserve Change and Work Status

- **WHEN** the selected card mode, theme or session activity changes
- **THEN** Change retains its title-row controls and idle behaviour, with native outline styling
- **AND** Work Status follows its current-chat borderless workflow/progress-row contract and release
  gate
- **AND** an activity-only update introduces no Board read

#### Scenario: Native theme and disabled appearance

- **WHEN** the slot offers Track or the host theme changes
- **THEN** it uses the native outline button appearance without extension-specific idle colours,
  backgrounds, border styling or opacity
- **AND** unavailable Track uses the native disabled state
- **AND** More buttons and progress bars retain their existing theme-based appearance

### Requirement: The most urgent session state wins

When several sessions linked to one change qualify for an icon, the red alert SHALL take precedence
over the yellow pause, and the yellow pause over the green play.

#### Scenario: One running, one waiting

- **WHEN** one linked session is running and another waits for an answer
- **THEN** the change shows the yellow pause icon

### Requirement: The session icon names and opens the session

An active session button SHALL name its state and representative session in its tooltip and
accessible name, and SHALL open that session. The inactive main-panel slot SHALL instead use a
neutral chain-link icon, with accessible name and preference-aware tooltip `Track in this chat`, and
link the current chat without navigation. Work Status's passive icon SHALL state activity accessibly
without button semantics or a Track control. Icon slots SHALL have no adjacent status caption.

#### Scenario: Open a waiting session

- **WHEN** the user activates an enabled yellow pause icon in the main panel
- **THEN** the session waiting for an answer opens

#### Scenario: Idle is not a session destination

- **WHEN** a Board, Compact or List item has no qualifying current session activity
- **THEN** its slot offers Track rather than a session-opening destination
- **AND** Track uses the neutral chain-link icon and is named `Track in this chat`
- **AND** an enabled Track is reachable by sequential keyboard navigation
- **AND** it does not imply tasklessness or completion

### Requirement: Session icons follow live host updates

Session icons SHALL follow the selected project's live session subscription without refreshing the
board or reading changes. A context change SHALL drop the previous project's sessions. A persisted
link SHALL follow subsequent ordinary chat activity regardless of whether work was launched through
an extension workflow.

#### Scenario: Session finishes

- **WHEN** a linked running session becomes ordinarily idle
- **THEN** Board/List/Compact retain their slot and offer Track without a board reload
- **AND** Change hides its activity control, retaining its idle behaviour
- **AND** becoming idle does not remove the link or complete tasks

#### Scenario: Session starts

- **WHEN** qualifying activity appears for an inactive Board, Compact or List item
- **THEN** the retained slot shows the representative session's icon, accessible name and tooltip
- **AND** its native footprint remains unchanged

#### Scenario: Ordinary chat work after tracking

- **WHEN** a user tracks a change while idle and later works in that same chat without an extension
  workflow launch
- **THEN** the persisted link drives running, waiting and failed activity through live host updates
- **AND** task completion remains independent of session activity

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

### Requirement: Track the current existing chat without starting work

Track SHALL persist the selected active change's explicit link on the current existing chat without
composing, sending, creating a chat/worktree, navigating or interrupting work. It SHALL require a
ready matching project, chat, checkout, root, planning target and installation. Repeated tracking of
the same link SHALL NOT duplicate Work Status membership.

#### Scenario: Track before implementation

- **WHEN** Track succeeds for a change while the current chat is idle
- **THEN** that change appears in the enabled Work Status section for that chat
- **AND** the composer, activity and task counts are unchanged by linking

#### Scenario: Adopt work already running

- **WHEN** an unlinked change is tracked from its inactive main-panel slot while the current chat
  runs
- **THEN** it appears as linked with that chat's current activity
- **AND** no new prompt is sent and the running work is not restarted

#### Scenario: Track an existing link

- **WHEN** Track is selected for an idle change already linked to the current chat
- **THEN** the link remains and Work Status still shows that change once

#### Scenario: A different chat in the same worktree

- **WHEN** a different chat opens in the same worktree
- **THEN** it does not inherit another chat's links
- **AND** linking it requires its own explicit Track or normal workflow linking

### Requirement: Untrack only the current chat's change link

Untrack in this chat SHALL remove only this installation's matching new-format active-change link on
the current chat. It SHALL preserve other links, composer text and running work. Success SHALL
remove the current-chat Work Status row. Tracking SHALL remain link-driven, without a saved
visibility or manual tracking list.

#### Scenario: Untrack a change linked to several chats

- **WHEN** Untrack in this chat succeeds while another chat also links to the change
- **THEN** the current chat's link and Work Status row are removed
- **AND** the other chat's link remains and can still contribute main-panel activity

#### Scenario: Track again

- **WHEN** the user explicitly tracks a previously untracked change in the current chat
- **THEN** its link and single Work Status row return
- **AND** normal workflow linking can also establish the link again

#### Scenario: Unlink support is unavailable

- **WHEN** the connected host cannot remove the current-chat change link through a supported
  interface
- **THEN** Untrack does not claim success, mutate another resource or substitute a hidden row
- **AND** the missing capability is reported rather than treated as a completed feature

### Requirement: Tracking mutations remain context-bound

Track and Untrack SHALL require current authoritative link coverage and a matching active change.
Pending, replaced or unavailable contexts SHALL NOT dispatch obsolete mutations. Known failure SHALL
be reported; uncertain outcomes SHALL be reconciled with fresh original-context session metadata
without automatic mutation retries. Cached display data SHALL NOT authorise linking or unlinking.

#### Scenario: Chat switches before dispatch

- **WHEN** the user switches chat after opening a change's More menu but before choosing Untrack
- **THEN** that stale selection removes no link from either chat

#### Scenario: Uncertain response

- **WHEN** a Track or Untrack response is lost after dispatch
- **THEN** fresh session metadata checks the original link identity without repeating the mutation
- **AND** feedback distinguishes confirmed current membership from an outcome that remains unknown

#### Scenario: No current chat or ready coverage

- **WHEN** there is no current chat, or its exact-directory link coverage is unavailable
- **THEN** Track and Untrack cannot mutate a link or create a replacement chat

### Requirement: Confirm tracking actions once

A confirmed Track SHALL rely on OpenChamber's success feedback. A confirmed Untrack SHALL retain
extension success feedback if the host does not confirm it. The extension SHALL preserve distinct
failure and uncertain-outcome feedback for both actions.

#### Scenario: Track succeeds

- **WHEN** the selected change is newly linked to the current chat and the link is confirmed
- **THEN** the host shows one success toast and the extension adds no success toast

#### Scenario: Untrack succeeds

- **WHEN** removal of this extension's matching link from the current chat is confirmed
- **THEN** the user sees one success confirmation, supplied by the extension if the host is silent
