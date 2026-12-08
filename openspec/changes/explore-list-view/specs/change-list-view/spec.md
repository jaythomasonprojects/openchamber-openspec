# Spec Delta

## Purpose

Let users scan and act on active and archived changes in a compact list without losing the existing
board presentation or changing how its data is loaded.

## ADDED Requirements

### Requirement: Board and List are presentations of the same changes

The viewer SHALL offer Board and List presentations of its existing stage sections. Switching SHALL
preserve search, collapse state, ordering, counts and selected context without reading change data
or modifying changes. Card presentation SHALL retain its existing content and controls.

#### Scenario: Toggle a searched board

- **WHEN** the user switches from Board to List with search text and collapsed sections
- **THEN** the same matching changes, section counts and effective disclosure states are shown
- **AND** no listing, summary, task or document read occurs because of the switch
- **AND** switching back restores card presentation without clearing search or saved collapse state

### Requirement: Initial presentation follows the host device rather than panel width

Without a saved choice, the initial presentation SHALL be Board for a host-reported desktop and List
for a phone or tablet. An absent device report SHALL default to Board. The default SHALL be chosen
once per mounted panel, not recomputed on resizing or later host updates.

#### Scenario: Narrow desktop panel

- **WHEN** a desktop opens the panel at phone-like width without a saved choice
- **THEN** Board is selected
- **AND** widening or narrowing the panel does not change the selection

#### Scenario: Mobile device

- **WHEN** a phone or tablet opens the panel without a saved choice
- **THEN** List is selected
- **AND** rotation, keyboard and theme updates do not change that selection

#### Scenario: No device report

- **WHEN** the panel opens without a host device report or a saved choice
- **THEN** Board is selected without guessing from viewport width or pointer type

### Requirement: Explicit presentation choices are device-local

An explicit selection SHALL apply across projects and be restored on reopening through supported
device-scoped extension storage. Unsupported, invalid or failed preference storage SHALL leave the
panel usable with its current choice or initial default. It SHALL NOT fall back to shared instance
storage. A late preference read SHALL NOT override a newer explicit selection.

#### Scenario: Independent phone and desktop

- **WHEN** the user chooses Board on a phone and List in a separate desktop browser profile
- **THEN** each profile restores its own choice on reopening
- **AND** moving between projects in one mounted panel preserves that panel's choice

#### Scenario: Storage unavailable

- **WHEN** device storage is unsupported or a preference operation fails
- **THEN** the user can still switch presentations for the mounted panel
- **AND** neither change loading nor workflow access is blocked
- **AND** no instance-storage request is substituted

#### Scenario: Selection while storage is pending

- **WHEN** the user selects List before a pending preference read returns Board
- **THEN** List remains selected

### Requirement: List items prioritise names labels and actions

Each list item SHALL show its indicator, name, optional compact labels and applicable right-aligned
actions in that order, without a goal preview or linear progress block. Long names SHALL truncate
with their full accessible name retained. Labels SHALL use the existing passive overflow count.
Activating the name SHALL open the corresponding Change view.

#### Scenario: Scan a populated item

- **WHEN** an active change has a long name, a goal and more labels than fit
- **THEN** its list item shows a truncated name, fitting labels and the hidden-label count
- **AND** its goal and complete metadata remain available in Change
- **AND** searching for its goal still matches it

#### Scenario: Archived list item

- **WHEN** an archived change is shown in List
- **THEN** its exact archived name opens its existing read-only Change view
- **AND** it shows applicable labels and task progress without workflow or session-opening controls
- **AND** it reserves no empty action area

### Requirement: Circular task progress remains separate from session activity

The indicator SHALL use a static arc for completed tasks as a proportion of total tasks and a
separate outline plus glyph for activity. Running SHALL use green and play, waiting yellow and
pause, and failed red and alert. No current activity SHALL use a neutral outline. Activity SHALL NOT
imply task completion, and taskless changes SHALL show no task arc or invented percentage.

#### Scenario: Running partially complete change

- **WHEN** a running change has six completed tasks out of ten
- **THEN** its indicator has a 60% task arc, green outline and play glyph
- **AND** an activity-only update leaves the task proportion unchanged

#### Scenario: Idle and failed are distinct

- **WHEN** an ordinarily completed session becomes idle
- **THEN** its activity outline becomes neutral, not red
- **AND** red remains reserved for the existing failed outcome

#### Scenario: Change without tasks

- **WHEN** a waiting change has no tasks
- **THEN** its indicator shows the waiting outline and pause glyph without a task arc
- **AND** it does not describe the absence of tasks as 0% task completion

### Requirement: List activity preserves existing session navigation

Active list items SHALL use the board's existing qualifying sessions, urgency ordering and live
updates. An actionable activity indicator SHALL name and open the representative session. With no
qualifying session, its progress display SHALL NOT become a session-opening control.

#### Scenario: Several linked sessions

- **WHEN** a change has qualifying running and waiting sessions
- **THEN** its list indicator shows waiting
- **AND** activating it opens the same representative session the board card would open
- **AND** the name separately opens the Change view

#### Scenario: Activity-only update

- **WHEN** a qualifying session changes activity
- **THEN** the retained list indicator updates without loading board or change data

### Requirement: List workflows retain primary destinations at narrow widths

Active list items SHALL retain the existing stage/profile-aware primary action and its destination
arrow. More SHALL remain available in wide lists and be omitted in narrow lists, where labels move
beneath the name. Secondary workflows SHALL remain available in Change. Controls SHALL retain native
touch targets and wrap rather than clip when required.

#### Scenario: Narrow Apply row

- **WHEN** an in-progress change is shown in a narrow list with Apply available
- **THEN** Apply and its destination arrow remain reachable at the right
- **AND** the main button keeps current-chat behaviour and the arrow keeps its applicable new-chat
  and new-worktree destinations
- **AND** More is absent while secondary workflows remain available after opening Change

#### Scenario: Planning and archived rows

- **WHEN** planning and archived changes appear in the same list
- **THEN** the planning row uses its existing available primary workflow rather than a forced Apply
- **AND** the archived row has no workflow controls

### Requirement: Compact presentation preserves accessible retained interaction

Task progress SHALL expose its exact completed and total counts accessibly. Activity SHALL have
textual state and session identity where available, not colour alone. Theme and ordinary data
updates SHALL retain applicable controls and focus. Switching presentations SHALL preserve focused
shared controls or transfer focus to their visible equivalent, without activating an action.

#### Scenario: Inspect an indicator

- **WHEN** assistive technology encounters a partially complete active indicator
- **THEN** it can identify task counts separately from session activity
- **AND** disabling tooltips does not remove those accessible descriptions

#### Scenario: Update or change presentation with focus

- **WHEN** activity or theme changes while a list control has focus
- **THEN** the applicable control remains mounted and focused
- **WHEN** switching presentations removes a focused presentation-specific control
- **THEN** focus moves to its visible equivalent or the change name without triggering it

#### Scenario: Enlarged text on a phone

- **WHEN** List is viewed at 320px width or an enlarged user text scale
- **THEN** names, labels and actions remain reachable without horizontal page overflow
- **AND** compactness does not shrink native touch targets
