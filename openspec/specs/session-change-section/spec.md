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

Tracking SHALL remain scoped to the current project, chat, exact checkout, OpenSpec root, planning
target and installation. The section SHALL show every matching new-format active-change link on that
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

- **WHEN** the scoped listing and required link coverage confirm no qualifying current-chat link
- **THEN** the section has no tracked rows
- **AND** changes are linked through Track in the main panel or existing workflow linking, not a
  separate Work Status tracking list

#### Scenario: Untrack from More

- **WHEN** Untrack in this chat succeeds for a Work Status row
- **THEN** that row disappears after authoritative link removal
- **AND** other changes and other chats' links remain untouched

### Requirement: Display only active automatic changes

Automatic tracking SHALL be intersected with the fresh active listing. Cached or legacy data SHALL
not reintroduce archived, deleted or unrelated changes.

#### Scenario: Change archived

- **WHEN** the automatic change leaves the active listing
- **THEN** its row disappears without a storage mutation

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
- **THEN** the Work Status row reflects the chat's current activity when first shown
- **AND** already-displayed rows continue following live activity without another change-data read
  for the activity update itself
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

#### Scenario: Initial rows reveal together

- **WHEN** the first read for the current context is in flight, awaiting the scoped listing, exact
  link coverage, selected summaries or skills/profile
- **THEN** the body footer and refresh spinner remain visible without counts-only rows, fabricated
  progress or a confirmed empty state
- **WHEN** the required reads settle for that same context
- **THEN** qualifying rows appear together in listing order with their applicable actions and actual
  task or planning-artefact progress; the footer may move once to make room
- **AND** a taskless row without a meaningful planning-artefact metric has no progress bar

#### Scenario: Workflow data unavailable

- **WHEN** a tracked change's summary or the skills/profile read settles unsuccessfully
- **THEN** the existing unavailable feedback remains and workflow actions are not enabled from
  cached counts
- **AND** only legitimately available progress is shown, and the failure is not converted into a
  ready stage, fabricated zero progress or `No tasks`

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, current-chat/context replacement, explicit Refresh, current-chat
completed turns and changes to matching link membership or resolved pending coverage. New exact
current-chat links absent from the cached listing SHALL trigger a read. Initial signals SHALL
coalesce, reads SHALL not overlap and at most one refresh SHALL queue. Activity-only updates, other
chats' completions, polling and visibility changes SHALL NOT trigger change-data reads.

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

#### Scenario: Track a change created after Work Status mounted

- **WHEN** the current chat gains an exact link absent from the previous covered snapshot and from
  the section's cached listing
- **THEN** the section queues one normal read without a manual Refresh or a Board reload
- **AND** the change only appears if the fresh active listing includes it, with summaries read only
  for qualifying linked changes

#### Scenario: An absent link does not cause repeated reads

- **WHEN** a newly linked change is absent from the refreshed active listing and subsequent
  snapshots repeat the link, duplicate references or change only activity
- **THEN** that link does not produce a row or trigger another change-data read
- **AND** links from other chats or mismatched scopes do not trigger a read

#### Scenario: Completion during a read

- **WHEN** another eligible refresh signal arrives during a read
- **THEN** at most one follow-up read is queued, with no overlapping reads

### Requirement: Keep display-only stale counts

Already-displayed prior counts SHALL retain their accessible `Last known` label while a read is
pending or fails. Display `Last known` on stale rows once the read has ended. A restored counts-only
snapshot SHALL NOT be shown during the initial load. Optional display caching SHALL remain bounded
and scoped to the full current-chat context. Cached data SHALL NOT establish links, workflow
readiness or action authority.

#### Scenario: Apply the keep display-only stale counts constraints

- **WHEN** display caching is used
- **THEN** it retains at most 50 full-context snapshots in memory and supported device storage
- **AND** identity includes project, chat, checkout, root and planning target
- **AND** restored rows are filtered through authoritative current links and the active listing
- **AND** unsupported or failed device storage does not block live reads or trigger an
  instance-storage fallback
- **AND** no cached count enables navigation, workflows or Untrack

#### Scenario: First read fails with eligible cached counts

- **WHEN** the first read fails after the current links and active listing have established
  membership
- **THEN** a matching restored snapshot can show only those confirmed rows as non-actionable
  `Last known` fallback
- **AND** unknown or unavailable membership cannot be populated from a snapshot

#### Scenario: Failed listing

- **WHEN** a refresh fails after counts were shown
- **THEN** a persistent native error toast reports the failure, prior information is visibly marked
  `Last known` and remains non-actionable, and Refresh remains available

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

Work Status SHALL reuse native typography, controls, host gutters and height reporting. Activity
glyphs SHALL remain passive, and interactive targets SHALL scale with user text. Ordinary updates
SHALL retain applicable keyed controls, focus and preference-aware tooltips.

#### Scenario: Apply the preserve native geometry and mounted controls constraints

- **WHEN** Work Status is shown on a desktop or touch device
- **THEN** the existing 13px desktop and 16px touch activity glyphs remain passive
- **AND** body-footer utilities use stock ghost icon buttons that scale with user text
- **AND** the host-owned section heading/disclosure keeps its native geometry without a guest
  toolbar
- **AND** rows grow to contain native SDK controls, with interactive coarse-pointer targets at least
  44×44px
- **AND** the existing total body inset remains 4px desktop and 10px touch: the host supplies 4px
  side margins, the guest adds zero desktop or 6px touch horizontal padding and no vertical padding
- **AND** the host touch tint and 2px vertical padding are not duplicated by a section wrapper
- **AND** progress sits immediately under its title/action line without an indented detail block
- **AND** at the 14px reference text size, keep 6px from a row to its progress and from the last
  change to the footer, and 12px between distinct changes, scaling with host text
- **AND** row gutters do not duplicate the main panel's outer layout
- **AND** automatic scrollbar gutters and auto-height reporting remain

#### Scenario: Inspect desktop control targets

- **WHEN** Work Status is shown with a fine pointer at the reference text scale
- **THEN** the primary action, ghost More and footer icons use stock SDK `xs` sizing
- **AND** they are visible at rest and retain stock hover and focus treatment
- **AND** the passive status icon does not reserve a button-sized interaction target

#### Scenario: Inspect touch controls

- **WHEN** Work Status is shown with a coarse pointer at the reference text scale
- **THEN** primary, More, name activation and the footer remain reachable without reduced targets
- **AND** the passive status glyph is not made into a button merely to match those targets

#### Scenario: Retain focus and fit a long name

- **WHEN** a narrow section shows a long name and receives a theme or activity update while an
  applicable row control has focus
- **THEN** that control remains mounted and focused
- **AND** the name retains accessible identity and local action-strip scrolling reveals full actions
- **AND** automatic height reporting includes complete rows, progress bars and body-footer utilities
- **AND** disabled tooltips do not remove accessible activity or task counts

#### Scenario: Empty status height

- **WHEN** the empty message and footer fit within the host's height limit
- **THEN** the reported height includes the empty message's spacing and the complete footer
- **AND** the section does not need a vertical scrollbar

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

### Requirement: Keep footer navigation, Refresh and an honest empty state

Work Status SHALL group `New change`, `Open board` and `Refresh` in the body footer. The only normal
empty message SHALL be `Nothing tracked`. Extension-owned labels, tooltips and accessible names
SHALL use sentence case. Literal change names and attached label data SHALL retain their spelling;
mailbox actions, storage values and dispatched prompts SHALL remain unchanged.

#### Scenario: Section-wide actions

- **WHEN** the Work Status section is expanded
- **THEN** the body footer provides the three named controls without a tracked count or a guest
  toolbar in the section heading

#### Scenario: Create from the footer

- **WHEN** New change is activated in a fresh ready scope, including with no qualifying change links
- **THEN** it uses the existing scoped mailbox to open the matching rail's creation dialogue,
  without reloading an already loaded matching board or automatically creating a change

#### Scenario: Reveal the board from the footer

- **WHEN** Open board is activated with a selected directory
- **THEN** it reveals this installation's board through the SDK without sending a mailbox action
- **AND** a ready OpenSpec scope is not required

#### Scenario: Confirm there are no tracked changes

- **WHEN** the successful scoped listing and required link coverage resolve with no qualifying rows
- **THEN** the section shows only `Nothing tracked` as its empty message
- **AND** a pending first read or unresolved link coverage does not show that empty message

#### Scenario: Project has no OpenSpec root

- **WHEN** the listing confirms that the project has no OpenSpec root
- **THEN** the section shows `Nothing tracked` without an error toast or retained rows
- **AND** New change is disabled while Open board and Refresh remain available

#### Scenario: Tracking is unavailable

- **WHEN** a broken OpenSpec root or a genuine read failure prevents a current tracking result
- **THEN** the section reports the error without showing `Nothing tracked`
- **AND** if there are no rows to display, the section shows `Tracking unavailable`

### Requirement: Work Status menus use host popovers

Work Status's single More menu SHALL use a host popover outside the section iframe with native SDK
controls. Desktop SHALL use the anchored container and mobile the host's bottom sheet. Workflow and
Untrack availability, supported destinations and captured-context guards SHALL be preserved. This
layout SHALL NOT change main-panel menus or the custom Labels filter.

#### Scenario: Open a desktop menu

- **WHEN** the user activates a ready Work Status More trigger
- **THEN** its menu opens outside the section iframe without clipping at the section boundary
- **AND** opening or dismissal performs no workflow, link mutation or additional change-data read

#### Scenario: Use mobile Work Status

- **WHEN** the user opens the same menu from mobile Work Status
- **THEN** its choices appear in the native bottom sheet with native touch targets and fitted height
- **AND** selecting a valid choice closes that opening and dispatches the chosen action at most once
- **AND** dismissal without selection leaves the chat, links and composer unchanged

#### Scenario: Keyboard and retained owner controls

- **WHEN** a menu is opened and used by keyboard
- **THEN** menu/item names, focus entry, navigation and Escape dismissal remain accessible
- **AND** closing recovers focus to the applicable owner trigger or a retained visible equivalent
- **AND** owner removal or a changed context retires the opening without automatic reopening

#### Scenario: Stale child selection

- **WHEN** the chat, change, stage, installation or permitted action changes after a menu opens
- **THEN** a late selection cannot compose, launch or unlink in the replacement context
- **AND** replacing or dismissing one opening cannot dispatch or close a newer opening

#### Scenario: Popover support unavailable

- **WHEN** the host does not advertise popover support or rejects opening
- **THEN** unavailable menu behaviour is reported honestly, without a false successful opening
- **AND** no silently clipped iframe dropdown or unapproved host upgrade substitutes for support

### Requirement: Empty tracking text aligns with neighbouring status body text

The `Nothing tracked` text SHALL use the same left inset as the body text of adjacent native Work
Status sections. The alignment SHALL apply to the empty message without shifting tracked rows or
footer controls.

#### Scenario: Compare the empty state in Work Status

- **WHEN** the section shows `Nothing tracked` next to native status sections at desktop and narrow
  touch widths
- **THEN** the message and neighbouring body text start at the same left edge
- **AND** the message remains readable and the footer stays in its existing position
