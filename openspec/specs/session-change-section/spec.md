# session-change-section Specification

## Purpose

Show the current session's automatically linked change, session activity and task progress in Work
Status. Open the full Change view for workflows rather than duplicating them in the section.

## Requirements

### Requirement: Contribute a project-gated Work Status section

When the Work Status release flag is enabled, the extension SHALL contribute `OpenSpec` only when a
project is open. It SHALL follow the shown session and rebuild from current scoped data when
reopened. Session/project replacement SHALL invalidate old responses and mounted rows. When
disabled, it SHALL contribute no section or chooser entry. All other requirements in this capability
SHALL apply only when Work Status is enabled.

#### Scenario: Switch sessions

- **WHEN** Work Status is enabled and another session opens while it remains mounted
- **THEN** the section follows that session and ignores late responses for its predecessor

#### Scenario: Work Status disabled for 1.3.0

- **WHEN** the 1.3.0 extension with Work Status disabled is installed or updated
- **THEN** neither its section nor its section chooser entry is available
- **AND** the retained section implementation is not treated as reviewed or accepted

### Requirement: Track automatically with exact directory coverage

Tracking SHALL be scoped to project, checkout, OpenSpec root, planning target and session.

#### Scenario: Apply the track automatically with exact directory coverage constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The section SHALL resolve at most one active change: the first matching extension-owned change item,
otherwise the session's exact worktree name. It SHALL not parse titles or conversation text.

The snapshot project, session record's project/directory/id and attached item's directory/root/
planning/change identity SHALL match. The exact directory's coverage SHALL be ready before inferring
either a link or its absence. Aggregate project topology errors SHALL not override ready directory
coverage. Missing, loading or errored directory coverage SHALL not become empty success.

#### Scenario: Attached change

- **WHEN** an authoritatively covered session has a matching scoped item for `add-login`
- **THEN** the section shows `add-login` if it is in the fresh active listing

#### Scenario: Aggregate topology failure

- **WHEN** the aggregate sessions snapshot is in error but this exact directory's coverage is ready
- **THEN** the matching session and change item remain usable without weakening identity checks

#### Scenario: Unknown coverage

- **WHEN** the exact directory's session metadata is still loading or failed
- **THEN** inference stays pending or unavailable, not a saved empty list

#### Scenario: Worktree fallback

- **WHEN** there is no matching item and the session's worktree name equals an active change
- **THEN** that change is shown without suffix stripping

### Requirement: Remove manual tracking and workflows

The section SHALL have no Track/Untrack UI, picker, saved manual-list precedence, workflow buttons,
workflow menus, inline creation forms, row disclosures or Collapse/Expand all controls. It SHALL not
read, write or delete legacy manual-tracking storage. Existing keys SHALL remain untouched and
ignored. The board's own workflows, creation and stage-collapse controls remain outside this change.

#### Scenario: Legacy manual list

- **WHEN** a session has an old saved list different from its current automatic link
- **THEN** the section uses automatic tracking and does not access the saved list

#### Scenario: No matching change

- **WHEN** no automatic change link or exact worktree fallback exists
- **THEN** the section is empty, with no control to add a manual link

### Requirement: Display only active automatic changes

Automatic tracking SHALL be intersected with the fresh active listing. Cached or legacy data SHALL
not reintroduce archived, deleted or unrelated changes.

#### Scenario: Change archived

- **WHEN** the automatic change leaves the active listing
- **THEN** its row disappears without a storage mutation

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

### Requirement: Activity reflects the shown session

The activity icon SHALL reuse the running play, waiting pause and failed alert treatment, with
neutral idle/unknown indicators. Running includes retries; waiting includes questions and
permissions. Idle SHALL not imply task completion. Activity SHALL update from the scoped session
subscription without reading the board or reloading task progress.

#### Scenario: Session becomes idle

- **WHEN** the shown session stops running
- **THEN** its row's activity changes without a board-wide read

### Requirement: Keep header navigation, Refresh and an honest empty state

The header SHALL show a tracked count, New change, Open board and Refresh, or an
unavailable/loading/empty state as appropriate.

#### Scenario: Apply the keep header navigation, Refresh and an honest empty state constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

With no automatic tracked changes in a session it SHALL show `Nothing tracked` and
`No changes tracked in this session.`. New change SHALL use the scoped mailbox to open the board's
existing creation dialogue, requiring a fresh ready scope. Open board SHALL only require a directory
and reveal the rail through the SDK without a mailbox action. Neither SHALL restore manual tracking.

Extension-owned labels, tooltips and accessible names SHALL use sentence case, including
`New change`, `Open board`, `Refresh` and `Open`. Literal change names and attached label data SHALL
retain their spelling; mailbox actions, storage values and any dispatched prompts SHALL remain
unchanged.

#### Scenario: Create from the header

- **WHEN** New change is activated in a ready scope with no automatic change link
- **THEN** the matching rail opens its existing creation dialogue without a board reload or an
  automatic create operation

#### Scenario: Project has no OpenSpec root

- **WHEN** a listing confirms that the project has no OpenSpec root
- **THEN** the section shows its normal empty state without an error toast or retained change rows
- **AND** New change is disabled without a ready scope, while Open board remains available
- **AND** broken roots and genuine read failures still report errors

### Requirement: Read progress from the scoped listing

Task counts SHALL come from the fresh scoped active listing. The section SHALL fetch neither task
contents, per-change planning status nor board-wide summaries. Section-only workflow summary
projections and prompt builders SHALL be removed.

#### Scenario: One tracked among many

- **WHEN** the project has many active changes
- **THEN** one scoped listing supplies progress without per-change summary or task reads

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, session/project replacement, explicit Refresh and a completed turn of
the shown session. Initial signals SHALL coalesce; reads SHALL not overlap and SHALL retain at most
one queued refresh. Session snapshots SHALL trigger another read only when automatic tracking
changes or pending coverage resolves. There SHALL be no polling or visibility-triggered reads.

#### Scenario: Other session finishes

- **WHEN** another session finishes a turn
- **THEN** this section does not read

### Requirement: Keep display-only stale counts

While a read is pending or fails, available prior counts SHALL remain explicitly labelled
`Last known` and non-actionable.

#### Scenario: Apply the keep display-only stale counts constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The optional display cache SHALL retain at most 50 full-context snapshots in memory and supported
device storage. Cached data SHALL never enable Open or cross project/session/checkout/root/planning
boundaries.

Restored rows SHALL be filtered to the current automatic selection. Unsupported or failed device
storage SHALL not prevent live reads, and SHALL not cause an instance-storage fallback.

#### Scenario: Failed listing

- **WHEN** a refresh fails after progress was shown
- **THEN** a persistent native error toast reports the failure, last-known progress remains marked
  stale, Open is disabled and Refresh remains available

### Requirement: Open the main-panel Change view through the SDK

Open SHALL reveal the existing rail panel and select the requested active change only within a
matching project, session, checkout, root and planning target.

#### Scenario: Apply the open the main-panel Change view through the SDK constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL use the SDK and the scoped consume-once mailbox, without a new permission, browser HTTP or
cross-frame DOM access.

Already loaded matching boards SHALL not reload their listing; a newly opened board SHALL use its
normal initial load. A stale or unavailable target SHALL require Refresh rather than force a
board-wide read. Full-screen extension pages SHALL not be opened by this action.

Requests SHALL be bounded, latest-wins per scope, consumed once, cancellable by id and expiring.
Failed or lost replies SHALL not cause automatic retries. The scaffold handoff SHALL use the same
scoped consume-once path; board creation itself is unchanged.

#### Scenario: Open a tracked change

- **WHEN** Open is activated on a live row and the matching board is already loaded
- **THEN** its Change view opens without another board listing

#### Scenario: Context differs

- **WHEN** the board cannot match the originating scope
- **THEN** it keeps its current selection and reports the failure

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

### Requirement: Board navigation targets the section's own installation

When Work Status is enabled, its Open board and change-opening actions SHALL reveal the panel
declared by that installation. A renamed installation SHALL NOT open the default release panel.
Existing context checks and consume-once selection handoff SHALL remain unchanged. This requirement
SHALL NOT enable the section while its release flag is false.

#### Scenario: Open a renamed installation's board

- **WHEN** an enabled Work Status section belongs to a renamed installation and Open board is
  activated
- **THEN** the host opens that installation's board

#### Scenario: Open a change through a renamed section

- **WHEN** an enabled renamed section opens a live tracked change
- **THEN** its existing scoped request is handed to its own board
- **AND** navigation to another installation is not used as recovery

#### Scenario: Work Status remains disabled

- **WHEN** the release build has Work Status disabled
- **THEN** correcting the retained navigation contributes no section or chooser entry
