# Spec Delta

## MODIFIED Requirements

### Requirement: Show non-expandable activity and progress rows

Each tracked change SHALL have one compact, non-expandable, single-line row: the shared circular
task-progress/activity indicator at the left, change name filling remaining space and truncating
with ellipsis, and one compact ghost icon button named `Open` at the right.

#### Scenario: Apply the show non-expandable activity and progress rows constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

There SHALL be no row expansion, stage dot, stage workflow, goal, labels or hidden detail strip. The
indicator SHALL use the shared static task arc and centre glyph, without a separate activity/status
outline. Only the glyph SHALL carry activity colour: green play, yellow pause or red filled square
stop for running, waiting or failed activity; idle and unknown SHALL leave the centre empty. There
SHALL be no separate task-caption line, percentage line or linear progress bar.

Exact `C of T tasks complete` counts and activity state SHALL remain available accessibly and in
enabled tooltips. With zero tasks, a neutral empty task track and accessible `No tasks` SHALL
remain, without a task arc, progressbar or invented task percentage; the indicator slot, accessible
activity state, name and Open SHALL remain. Progress SHALL appear as soon as scoped counts show at
least one task. Stale counts SHALL remain explicitly marked `Last known`, including without a
separate progress caption, and SHALL NOT enable Open.

#### Scenario: Complete change

- **WHEN** the tracked change has one completed task out of one
- **THEN** its task arc is complete and its accessible progress reads `1 of 1 tasks complete`
- **AND** task completion does not imply running session activity

#### Scenario: Tasks added to a taskless change

- **WHEN** a tracked change has zero tasks
- **THEN** its neutral empty task track, activity slot, name and Open are shown, without a task arc,
  progressbar, caption, percentage or linear bar, and its accessible state includes `No tasks`
- **AND** the slot shows only a coloured glyph for activity, or an empty centre when idle
- **WHEN** a subsequent scoped read reports at least one task
- **THEN** its task arc appears with accessible completed and total counts

#### Scenario: Long name

- **WHEN** a name exceeds the available width
- **THEN** it fills the remaining space and truncates with ellipsis before Open wraps
- **AND** the indicator retains its place at the left with no separate activity/status outline

#### Scenario: Refresh retains stale counts

- **WHEN** a read is pending or fails after task counts were shown
- **THEN** retained progress is visibly marked `Last known` and Open is disabled
- **AND** the indicator does not treat cached counts as fresh or change automatic membership

### Requirement: Preserve native geometry and mounted controls

Retain desktop 13px text and activity glyphs, a 24px header minimum with 2px following gap and 26px
name-row minimum. Right-side controls SHALL use standard small ghost icon buttons, with the same
sizing as the panel's shared icon controls: 28px high on fine pointers and 36px on coarse pointers
at the reference text scale, scaling with user text size. Rows SHALL grow to contain their controls
and shared indicator.

#### Scenario: Apply the preserve native geometry and mounted controls constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Header controls SHALL have a 4px gap. Their boxes SHALL share Open's right edge and be vertically
centred. Control glyphs and padding SHALL use the shared small icon-button presentation rather than
separate Work Status dimensions. Touch SHALL retain the 36px header minimum, 6px following gap, 44px
row minimum and 16px activity glyphs. The name row SHALL use pinned Context sources' 8px desktop /
12px touch gap, including the space between the truncated name and Open.

The total body inset SHALL match pinned Context sources: 4px desktop and 10px touch. Because the
host iframe wrapper already supplies 4px side margins, the guest root SHALL add zero desktop padding
and 6px horizontal touch padding, with no vertical root padding. The host-owned touch surface SHALL
supply its existing tint and 2px vertical padding without a duplicate section wrapper. Row
indicators SHALL align with header text at the left, and Open with header controls at the right.
There SHALL be no article top margin or separate indented progress block.

Host gutters, status-only automatic scrollbar gutter and auto-height reporting SHALL remain intact.
Long names SHALL fit narrow widths without horizontal overflow. Theme changes and ordinary reads
SHALL keep keyed row controls and focus. Tooltips SHALL honour the extension preference, with
accessible names and progress retained when hints are disabled.

#### Scenario: Inspect desktop control targets

- **WHEN** Work Status is shown with a fine pointer at the reference text scale
- **THEN** New change, Open board, Refresh and Open have standard small ghost button targets 28px
  high, rather than the custom 17px targets
- **AND** the header and name row grow to fit them and the shared indicator without clipping

#### Scenario: Inspect touch controls

- **WHEN** Work Status is shown with a coarse pointer at the reference text scale
- **THEN** all four icon controls use 36px-high touch targets instead of the custom 29px targets
- **AND** the existing touch row spacing and 44px name-row minimum remain intact

#### Scenario: Retain focus and fit a long name

- **WHEN** a narrow Work Status section shows a long change name and receives a theme or activity
  update while Open has keyboard focus
- **THEN** Open remains mounted and focused with an accessible name
- **AND** the name truncates before Open without horizontal overflow
- **AND** automatic height reporting includes the row's indicator and controls
