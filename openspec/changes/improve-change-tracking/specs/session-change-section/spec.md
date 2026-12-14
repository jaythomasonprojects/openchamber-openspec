# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Remove manual tracking and workflows`
- TO: `### Requirement: Use session links instead of manual tracking lists`
- FROM: `### Requirement: Show non-expandable activity and progress rows`
- TO: `### Requirement: Show List-style tracked-change rows`
- FROM: `### Requirement: Read progress from the scoped listing`
- TO: `### Requirement: Read scoped data for tracked-change workflows`

## MODIFIED Requirements

### Requirement: Track automatically with exact directory coverage

Tracking SHALL remain scoped to the current project, chat, exact checkout, OpenSpec root, planning
target and installation. The section SHALL show every matching explicit active-change link on that
chat, deduplicated in listing order. Other chats, worktree names, titles and conversation text SHALL
NOT establish membership. Activity and task completion SHALL NOT determine membership.

#### Scenario: Apply the track automatically with exact directory coverage constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The snapshot project, current session's project/directory/id and attached item's directory, root,
planning target, active collection and change identity SHALL match. Project and bulk references
SHALL NOT qualify. The exact directory's coverage SHALL be ready before inferring either links or
their absence. Aggregate project topology errors SHALL not override ready directory coverage.
Missing, loading or errored directory coverage SHALL not become empty success.

#### Scenario: Attached change

- **WHEN** the authoritatively covered current chat has a matching scoped item for `add-login`
- **THEN** the section shows `add-login` if it is in the fresh active listing

#### Scenario: Several links on the current chat

- **WHEN** the current chat has matching links to two active changes, including duplicate references
- **THEN** both changes appear once, in listing order
- **AND** neither the first link nor the session's activity hides the other change

#### Scenario: Switch sessions

- **WHEN** another chat opens in the same checkout
- **THEN** the list follows only that chat's matching links
- **AND** late reads, cached rows and pending actions from the previous chat cannot populate or
  mutate the replacement context

#### Scenario: No chat open

- **WHEN** a checkout is selected without an open chat
- **THEN** no tracked rows or link-mutation targets are offered
- **AND** the section does not aggregate other chats to fill the list

#### Scenario: Aggregate topology failure

- **WHEN** the aggregate sessions snapshot is in error but this exact directory's coverage is ready
- **THEN** the matching current chat and change items remain usable without weaker identity checks

#### Scenario: Unknown coverage

- **WHEN** the exact directory's session metadata is loading or failed
- **THEN** membership stays pending or unavailable, not a saved empty list

#### Scenario: Worktree fallback

- **WHEN** no matching item exists and the session's worktree name equals an active change
- **THEN** that name does not introduce a tracked row

#### Scenario: Other chats and worktrees

- **WHEN** another chat links to a change, including in the same checkout or a worktree sharing its
  planning root
- **THEN** that link contributes no Work Status row, activity or completion-triggered read for the
  current chat

### Requirement: Use session links instead of manual tracking lists

The section SHALL derive membership from real current-chat change links, whether created by Track or
ordinary workflow linking. It SHALL expose Untrack in this chat through More, using the shared link
semantics. It SHALL NOT read, write or delete legacy manual-tracking storage, create a saved
visibility list, or add a session picker, inline creation form, row disclosure or Collapse/Expand
all control.

#### Scenario: Legacy manual list

- **WHEN** a session has a legacy saved list different from its current explicit links
- **THEN** the section uses only matching explicit links and does not access that saved list

#### Scenario: No matching change

- **WHEN** no qualifying current-chat change link exists
- **THEN** the section shows its existing empty state
- **AND** changes are linked through Track in the main panel or existing workflow linking, not a
  separate Work Status tracking list

#### Scenario: Untrack from More

- **WHEN** Untrack in this chat succeeds for a Work Status row
- **THEN** that row disappears after authoritative link removal
- **AND** other changes and other chats' links remain untouched

### Requirement: Show List-style tracked-change rows

Each tracked change SHALL use the main panel's single-line List-style row without labels: compact
passive activity icon, clickable change name, stage/profile-aware primary workflow, destination menu
and applicable More. There SHALL be no separate Open button, visible task count, progress ring/bar,
goal, expansion or hidden detail strip. Exact task counts and activity SHALL remain accessible and
available in enabled tooltips.

#### Scenario: Apply the show non-expandable activity and progress rows constraints

- **WHEN** the enabled section shows an active linked change
- **THEN** it uses the same workflow selection, captions, ordering, destinations and guards as the
  main List
- **AND** More includes Untrack in this chat independently of secondary workflow availability
- **AND** no labels, copied board toolbar or board stage-section controls are introduced

#### Scenario: Complete change

- **WHEN** a tracked change has one completed task out of one
- **THEN** accessible progress reads `1 of 1 tasks complete` without a visible progress graphic
- **AND** task completion does not imply running activity or verification

#### Scenario: Tasks added to a taskless change

- **WHEN** a tracked change has zero tasks
- **THEN** the row exposes `No tasks` without an invented percentage or progressbar role
- **AND** its passive activity slot, name and applicable workflow controls remain
- **WHEN** a subsequent scoped read reports tasks
- **THEN** accessible exact task counts update without adding a visible progress graphic

#### Scenario: Long name

- **WHEN** a name cannot fit alongside the native actions
- **THEN** it truncates accessibly before any action target is reduced
- **AND** unavoidable action overflow uses the main List's local action-strip scrolling and keyboard
  reveal, not whole-row or page overflow

#### Scenario: Refresh retains stale counts

- **WHEN** a read is pending or fails after task counts were shown
- **THEN** retained information is marked `Last known`
- **AND** stale row information enables no navigation, workflow or Untrack

### Requirement: Activity reflects the shown session

Every tracked row SHALL reflect only the current chat's activity through a compact passive icon:
green play for running/retrying, yellow pause for questions/permissions, red filled square for
failure and neutral idle/unknown meaning. It SHALL have no button semantics, hit target or keyboard
stop. Activity SHALL update live without reading change data and SHALL NOT prove task completion or
the topic of the chat's work.

#### Scenario: Session becomes idle

- **WHEN** the shown session stops running
- **THEN** its rows' passive activity changes without a board-wide read
- **AND** their links and membership remain

#### Scenario: Ordinary chat work

- **WHEN** the user tracks a change and later works in the same chat without extension Apply
- **THEN** live running, waiting and failed states appear for that linked change
- **AND** no workflow launch is required to start observing the chat

#### Scenario: Already running when linked

- **WHEN** Track links a change to the currently running chat
- **THEN** its Work Status row reflects the chat's current activity as soon as the link is observed
- **AND** no prompt is submitted or work restarted

#### Scenario: Several linked changes

- **WHEN** the current chat links to several changes
- **THEN** all rows reflect that chat's same activity
- **AND** the section does not claim that every linked change is being worked on in that turn

### Requirement: Read scoped data for tracked-change workflows

Exact task counts SHALL come from the scoped active listing. Workflow stages and prompts SHALL use
current planning summaries only for qualifying linked listed changes, plus the normal skill/profile
read. The section SHALL NOT fetch task/document contents, prefetch unlinked changes' summaries or
reload the main board to populate its own rows. Missing or malformed data SHALL NOT become invented
workflow readiness.

#### Scenario: One tracked among many

- **WHEN** the project has many active changes but the current chat links to one
- **THEN** the section obtains a scoped listing and workflow data for only that tracked change
- **AND** no unlinked summaries, task contents or documents are read

#### Scenario: Workflow data unavailable

- **WHEN** a tracked change's summary is pending or fails
- **THEN** its unavailable state is shown and its workflow actions are not enabled from cached
  counts
- **AND** an error is not converted into a ready stage or `No tasks`

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, current-chat/context replacement, explicit Refresh, current-chat
completed turns and changes to matching link membership or resolved pending coverage. Initial
signals SHALL coalesce, reads SHALL not overlap and at most one refresh SHALL queue. Activity-only
updates, other chats' completions, polling and visibility changes SHALL NOT trigger change-data
reads.

#### Scenario: Other session finishes

- **WHEN** another session finishes a turn
- **THEN** this section does not read, even if that chat links to the same change

#### Scenario: Current chat finishes

- **WHEN** the current chat completes an observed turn after ordinary work
- **THEN** the section refreshes listing counts and workflow summaries for its linked active changes
- **AND** the main board is not reloaded

#### Scenario: Membership changes

- **WHEN** the current chat gains or loses a matching change link
- **THEN** the section reconciles membership and required data in that same scoped context
- **AND** a removed link cannot survive through a restored display cache

#### Scenario: Completion during a read

- **WHEN** another eligible refresh signal arrives during a read
- **THEN** at most one follow-up read is queued, with no overlapping reads

### Requirement: Keep display-only stale counts

Available prior counts SHALL remain explicitly `Last known` while a read is pending or fails.
Optional display caching SHALL remain bounded and scoped to the full current-chat context. Cached
data SHALL NOT establish links, workflow readiness or action authority.

#### Scenario: Apply the keep display-only stale counts constraints

- **WHEN** display caching is used
- **THEN** it retains at most 50 full-context snapshots in memory and supported device storage
- **AND** identity includes project, chat, checkout, root and planning target
- **AND** restored rows are filtered through authoritative current links and the active listing
- **AND** unsupported or failed device storage does not block live reads or trigger an
  instance-storage fallback
- **AND** no cached count enables navigation, workflows or Untrack

#### Scenario: Failed listing

- **WHEN** a refresh fails after counts were shown
- **THEN** a persistent native error toast reports the failure, prior information remains stale and
  non-actionable, and Refresh remains available

### Requirement: Open the main-panel Change view through the SDK

Activating a live row's change name SHALL reveal the existing rail panel and select that active
change only in a matching project, current chat, checkout, root and planning target. It SHALL use
the existing scoped handoff and this installation's panel without a separate row Open button,
browser HTTP or cross-frame DOM access.

#### Scenario: Apply the open the main-panel Change view through the SDK constraints

- **WHEN** a row requests Change navigation
- **THEN** an already loaded matching board selects Change without reloading its listing
- **AND** a newly opened board uses its normal initial load
- **AND** stale or unavailable targets require Refresh rather than a forced board-wide read
- **AND** no full-screen extension page is opened
- **AND** requests remain bounded, latest-wins per scope, consumed once, cancellable and expiring
- **AND** lost or failed replies do not trigger automatic retries
- **AND** header New change retains its existing scoped creation-dialogue handoff

#### Scenario: Open a tracked change

- **WHEN** the user activates a live row's name and the matching board is already loaded
- **THEN** that Change view opens without another board listing

#### Scenario: Context differs

- **WHEN** the board cannot match the originating scope
- **THEN** it keeps its selection and reports the failure

#### Scenario: Chat switches during navigation

- **WHEN** the current chat changes during a pending row-name or New change handoff
- **THEN** that obsolete request cannot navigate or act in the replacement chat

### Requirement: Preserve native geometry and mounted controls

Work Status SHALL use shared List-style row typography and workflow controls rather than bespoke
progress-row geometry. Its status glyph SHALL remain compact and passive; interactive controls SHALL
retain native targets and scale with user text. Existing host gutters, section header controls,
automatic scrollbar gutter and auto-height reporting SHALL remain. Ordinary updates SHALL retain
applicable keyed controls, focus and preference-aware tooltips.

#### Scenario: Apply the preserve native geometry and mounted controls constraints

- **WHEN** Work Status is shown on a desktop or touch device
- **THEN** the existing 13px desktop and 16px touch activity glyphs remain passive
- **AND** header controls retain their standard small icon-button presentation and 4px gap
- **AND** the header retains its 24px desktop minimum and 2px following gap, or 36px touch minimum
  and 6px following gap, growing to contain user-scaled controls
- **AND** rows grow to contain native List-style controls, with interactive coarse-pointer targets
  at least 44×44px
- **AND** the existing total body inset remains 4px desktop and 10px touch: the host supplies 4px
  side margins, the guest adds zero desktop or 6px touch horizontal padding and no vertical padding
- **AND** the host touch tint and 2px vertical padding are not duplicated by a section wrapper
- **AND** there is no article top margin or indented progress block
- **AND** row gutters do not duplicate the main panel's outer layout

#### Scenario: Inspect desktop control targets

- **WHEN** Work Status is shown with a fine pointer at the reference text scale
- **THEN** row actions reuse the main List's native metrics rather than custom compact hit targets
- **AND** the passive status icon does not reserve a button-sized interaction target

#### Scenario: Inspect touch controls

- **WHEN** Work Status is shown with a coarse pointer at the reference text scale
- **THEN** primary, destination, More and name activation remain reachable without reduced targets
- **AND** the passive status glyph is not made into a button merely to match those targets

#### Scenario: Retain focus and fit a long name

- **WHEN** a narrow section shows a long name and receives a theme or activity update while an
  applicable row control has focus
- **THEN** that control remains mounted and focused
- **AND** the name retains accessible identity and local action-strip scrolling reveals full actions
- **AND** automatic height reporting includes the complete rows and header
- **AND** disabled tooltips do not remove accessible activity or task counts
