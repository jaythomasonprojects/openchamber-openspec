# Spec Delta

## MODIFIED Requirements

### Requirement: Show borderless tracked-change rows

Each tracked change SHALL use a borderless row with a passive activity icon, clickable name and
inline workflow controls, with the labelled primary before More and no separate destination arrow.
A slim native-themed bar underneath SHALL show meaningful progress using the main board's task or
planning-artefact metric. Exact progress and activity SHALL remain accessible and available in
enabled tooltips, without visible counts.

#### Scenario: Apply the show non-expandable activity and progress rows constraints

- **WHEN** the enabled section shows an active linked change
- **THEN** it uses the main List's workflow selection, primary captions, destinations and guards
- **AND** the primary action prepares the current-chat draft; More contains alternate destinations,
  applicable secondary workflows and Untrack in this chat
- **AND** More remains available when any of those choices are available and is omitted otherwise
- **AND** no labels, copied board toolbar or board stage-section controls are introduced
- **AND** rows add no individual border, card background or disclosure control
- **AND** the host's section surface is not duplicated by a guest wrapper
- **AND** no tracked-count caption, separate Open button, progress ring, goal, expansion toggle or
  hidden detail strip is introduced

#### Scenario: Complete change

- **WHEN** a tracked change has one completed task out of one
- **THEN** accessible progress reads `1 of 1 tasks complete` and the slim task bar is full
- **AND** no task-count caption is visible
- **AND** task completion does not imply running activity or verification

#### Scenario: Tasks added to a taskless change

- **WHEN** a tracked change has zero tasks
- **THEN** the row exposes `No tasks` without an invented task percentage or task progressbar
- **AND** any planning-artefact bar uses actual planning readiness, names that distinct metric
  accessibly and does not imply task completion
- **AND** its passive activity slot, name and applicable workflow controls remain
- **WHEN** a subsequent scoped read reports tasks
- **THEN** accessible exact task counts and the task progress bar update from those counts

#### Scenario: Planning progress

- **WHEN** a tracked planning change has current artefact readiness but no task progress
- **THEN** its bar reflects that artefact readiness using the main board's progress semantics
- **AND** exact artefact progress is accessible without a visible count or percentage caption

#### Scenario: Long name

- **WHEN** a name cannot fit alongside the native actions
- **THEN** it truncates accessibly before any action target is reduced

#### Scenario: Each primary workflow precedes More

- **WHEN** a tracked row has both a primary action and More, with Apply or another workflow primary
- **THEN** the primary precedes More visually, in the DOM and by Tab order
- **AND** the gap is 6 px and both coarse-pointer targets are at least 44 × 44 px
- **AND** Board and Change keep their existing action order

#### Scenario: Actions fit within the section

- **WHEN** the native workflow controls fit in the Work Status action strip
- **THEN** both controls and the primary button's native edge treatment are visible without
  horizontal scrolling or clipping at the strip or iframe edge

#### Scenario: Keyboard reveals a scrolled action

- **WHEN** the native controls cannot fit together, but each target can fit within the strip
- **THEN** native horizontal panning can fully reveal each action individually
- **AND** Tab and Shift+Tab reveal the full focused action with its native edge treatment; resizing
  preserves reveal of an applicable focused action
- **AND** revealing an action scrolls only the local strip, without reducing targets, moving focus
  away from the target or dispatching an action

#### Scenario: Touch operates the actions in a narrow row

- **WHEN** a long title truncates in a narrow coarse-pointer row
- **THEN** a tap on the primary prepares the current-chat draft and a tap on More opens its menu
- **AND** panning the strip alone does not activate either control

#### Scenario: Refresh retains stale counts

- **WHEN** a same-context refresh is pending and already-shown rows still belong
- **THEN** those rows and their progress remain mounted and the retained rows and footer do not
  shift while the refresh control spins
- **AND** the rows remain inactive without inline loading text, counts retain their accessible
  `Last known` label and stale data enables no navigation, workflow or Untrack
- **AND** authoritative removal or context replacement still retires affected rows
