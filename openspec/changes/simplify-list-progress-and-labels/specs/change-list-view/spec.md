# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Circular task progress remains separate from session activity`
- TO: `### Requirement: Task completion text remains separate from session activity`

## MODIFIED Requirements

### Requirement: List items prioritise names labels and actions

List SHALL show the activity slot, name, exact task count, optional labels and right-aligned
actions, without a goal preview or progress graphic. Name and count SHALL share a Change-opening
target, stacking at widths up to 640px and appearing inline above it. Names SHALL fill remaining
space and truncate accessibly. Labels SHALL use a bounded share when inline and spare space left of
actions when those move below, with ordered passive `+N` folding.

#### Scenario: Scan a populated item

- **WHEN** an active change above 640px panel width has a long name, a goal and more labels than fit
- **THEN** its list item shows a truncated name, exact completed/total count, fitting labels and the
  hidden-label count
- **AND** activity, name, count, labels and actions share one line when space permits
- **AND** its goal and complete metadata remain available in Change
- **AND** searching for its goal still matches it

#### Scenario: Labels progressively yield space

- **WHEN** a list above 640px panel width narrows and fewer labels fit its bounded label area
- **THEN** labels yield progressively to the passive hidden-label count rather than a fixed limit
- **AND** label width does not grow or shrink because individual badges become hidden
- **AND** the name uses remaining space without wrapping individual labels onto another line

#### Scenario: Compact label boundary

- **WHEN** List is at 640px panel width or below
- **THEN** the name and task count stack within their shared Change-opening target
- **AND** labels are not hidden merely because of panel width
- **AND** labels use available space alongside actions, including left of actions on their lower row
- **AND** the entire optional preview yields if even its complete overflow count cannot fit
- **AND** all labels remain available in Change
- **WHEN** the panel widens above 640px
- **THEN** name and count become inline and labels return to their bounded inline allocation

#### Scenario: Archived list item

- **WHEN** an archived change is shown in List
- **THEN** its exact archived name and completion text open its existing read-only Change view
- **AND** it shows applicable labels and task counts without workflow or session-opening controls
- **AND** it reserves no empty action area

### Requirement: Task completion text remains separate from session activity

Every List row SHALL show exact completed/total text such as `6 of 10`, with accessible meaning
`6 of 10 tasks complete`, or `No tasks` when taskless. It SHALL show no circular or linear progress
graphic. Activity SHALL use the existing native button with green play, yellow pause or red filled
square for running, waiting or failed. Idle/unknown SHALL show no activity glyph. No coloured row
border SHALL be added. Activity SHALL NOT imply completion.

#### Scenario: Running partially complete change

- **WHEN** a running change has six completed tasks out of ten
- **THEN** its row shows `6 of 10` and a separate green play activity control
- **AND** an activity-only update leaves its task counts unchanged

#### Scenario: Idle and failed are distinct

- **WHEN** an ordinarily completed session becomes idle
- **THEN** its activity glyph disappears without changing completion text
- **AND** red filled square stop remains reserved for the existing failed outcome
- **AND** no activity/status border is added

#### Scenario: Change without tasks

- **WHEN** a waiting change has no tasks
- **THEN** its row shows `No tasks` and a separate yellow pause activity control
- **AND** it has no progress graphic, progressbar role or invented 0%/`0 of 0` completion

#### Scenario: Idle taskless change

- **WHEN** a taskless change has no current activity
- **THEN** `No tasks` remains visible and the passive activity slot retains name alignment
- **AND** no inactive session button enters keyboard navigation
- **AND** no task progress or failed activity is invented

#### Scenario: Zero and fully complete tasks

- **WHEN** task counts are zero of ten or ten of ten
- **THEN** the row shows `0 of 10` or `10 of 10` without deriving a capacity-warning colour
- **AND** activity remains independently determined by the existing session classification

### Requirement: List workflows retain primary destinations at narrow widths

Active List items SHALL retain the existing stage/profile-aware primary action and destination
arrow. More SHALL retain its shared accepted appearance above 640px and remain hidden at or below
640px; labels SHALL instead follow available space. Secondary workflows SHALL remain available in
Change. Controls SHALL keep native targets. The existing protective action-row fallback and
exceptional wrapping SHALL prevent clipping of actions and completion.

#### Scenario: Narrow Apply row

- **WHEN** an in-progress change is shown at or below 640px panel width with Apply available
- **THEN** Apply and its destination arrow remain reachable at the right
- **AND** the main button keeps current-chat behaviour and the arrow keeps its applicable new-chat
  and new-worktree destinations
- **AND** More is absent while secondary workflows remain available in Change
- **AND** labels use any available space without displacing the primary action
- **AND** the name truncates accessibly, with actions moving below at the existing protective
  fallback

#### Scenario: Roomy desktop row

- **WHEN** List is shown at roomy desktop width above 640px
- **THEN** More, bounded labels and the primary split action retain their shared native presentation

#### Scenario: Planning and archived rows

- **WHEN** planning and archived changes appear in the same list
- **THEN** the planning row uses its existing available primary workflow rather than a forced Apply
- **AND** the archived row has no workflow controls or empty reserved action column

### Requirement: Compact presentation preserves accessible retained interaction

Task completion SHALL remain visible and expose exact counts accessibly. Activity SHALL have textual
state and session identity where available, not colour alone. Theme and ordinary data updates SHALL
retain applicable controls and focus. Switching presentations SHALL preserve shared-control focus or
transfer it to a visible equivalent without activating an action.

#### Scenario: Inspect an indicator

- **WHEN** assistive technology encounters a partially complete active row
- **THEN** it can identify exact task counts separately from session activity
- **AND** disabling tooltips does not remove those accessible descriptions
- **AND** opening the activity control opens the representative session while the name/count opens
  Change

#### Scenario: Update or change presentation with focus

- **WHEN** activity or theme changes while a list control has focus
- **THEN** the applicable control remains mounted and focused
- **WHEN** switching presentations removes a focused presentation-specific control
- **THEN** focus moves to its visible equivalent or the change name without triggering it

#### Scenario: Enlarged text on a phone

- **WHEN** List is viewed at 311px or 320px width or an enlarged user text scale
- **THEN** names, completion text and primary destinations remain reachable without horizontal
  overflow
- **AND** labels can use spare space on the action row without clipping a badge or its passive count
- **AND** enlarged counts can increase row height rather than being truncated
- **AND** native touch targets are not reduced to retain a single row

#### Scenario: Compact indicator spacing preserves native targets

- **WHEN** List is shown at or below 640px panel width at reference touch text scale
- **THEN** the row retains equal 6-reference-unit horizontal padding and 4-unit gaps, including
  archived rows, while roomy List retains its existing 12px padding and 8px gaps
- **AND** activity uses ordinary native small-button metrics on fine pointers, not a custom ring
  slot
- **AND** applicable controls retain at least 44×44px targets on coarse pointers and grow with text
- **AND** primary controls retain a visible trailing gutter and existing panel gutters
- **AND** passive slots keep taskless, idle and busy names aligned without an invisible active
  button

#### Scenario: Retain unavailable and stale information

- **WHEN** an existing summary becomes stale or unavailable
- **THEN** its existing disclosure and disabled-action rules remain visible and separate from counts
- **AND** failed reads are not converted into `No tasks` or invented fresh counts

## ADDED Requirements

### Requirement: List label capacity follows independent available space

The optional label preview SHALL use parent-allocated space independent of currently visible badges.
It SHALL preserve ordered whole labels and exact passive overflow counts without additional reads or
fixed label limits. Released action-row space SHALL become available to labels without a
311px-specific layout or another label-rendering system.

#### Scenario: Labels gain the lower action row

- **WHEN** actions move below the name at the existing narrow-row fallback
- **THEN** the label preview can occupy the space to their left
- **AND** changes in its visible badges do not alter its allocated width or create a resize loop
- **AND** action targets and completion text retain priority over the optional preview

#### Scenario: Typography or retained hidden sections change

- **WHEN** text metrics change or a retained hidden section is revealed
- **THEN** the existing preview recalculates complete badges and hidden counts for its allocated
  space
- **AND** it introduces no new board reads, metadata writes or workflow actions
