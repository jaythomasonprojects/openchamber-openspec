# change-list-view Specification

## Purpose

Let users scan and act on active and archived changes in a compact list without losing the existing
board presentation or changing how its data is loaded.

## Requirements

### Requirement: Board and List are presentations of the same changes

The viewer SHALL offer Board, List and Compact modes for the same stage sections. Switching SHALL
preserve search, collapse state, ordering, counts and selected context without reading change data
or modifying changes. Full Card SHALL place its two-row full-width label block below the goal and
above progress/actions; Compact SHALL retain its existing compact hierarchy. Resizing SHALL NOT
change mode, remove full Card content or expand Compact content.

#### Scenario: Toggle a searched board

- **WHEN** the user switches from Board to List with search text and collapsed sections
- **THEN** the same matching changes, section counts and effective disclosure states are shown
- **AND** no listing, summary, task or document read occurs because of the switch
- **AND** switching back restores the selected card mode without clearing search or saved collapse
  state

#### Scenario: Select either card mode at either width

- **WHEN** a user selects full Board on a phone or Compact on a desktop
- **THEN** that mode retains its own content independently of available width
- **AND** changing to List preserves the existing one-line presentation

### Requirement: Initial presentation follows the host device rather than panel width

Without an accepted saved choice, the initial presentation SHALL be Compact for a host-reported
phone, List for a tablet, and Board for a desktop or absent/unknown device report. The default SHALL
be chosen once per mounted panel, not recomputed on resizing or later host updates. A valid saved
Board, List or Compact preference SHALL override the default unless a newer explicit choice exists.

#### Scenario: Narrow desktop panel

- **WHEN** a desktop opens the panel at phone-like width without a saved choice
- **THEN** Board is selected with its full card content
- **AND** widening or narrowing the panel does not change the selection

#### Scenario: Mobile device

- **WHEN** a phone opens the panel without an accepted saved choice
- **THEN** Compact is selected
- **WHEN** a tablet opens the panel without an accepted saved choice
- **THEN** List remains its initial selection
- **AND** rotation, keyboard and theme updates do not change either device's selection

#### Scenario: No device report

- **WHEN** the panel opens without a host device report or a saved choice
- **THEN** Board is selected without guessing from viewport width or pointer type
- **AND** an unknown device report uses the same default

### Requirement: Explicit presentation choices are device-local

Explicit Board, List or Compact selections SHALL apply across projects and restore on reopening
through supported device-scoped extension storage. Existing saved Board/List values SHALL remain
valid. Unsupported, invalid or failed storage SHALL leave the current choice or initial default
usable, without shared instance-storage fallback. A late read SHALL NOT override a newer explicit
selection; rapid choices SHALL persist in selection order.

#### Scenario: Independent phone and desktop

- **WHEN** the user chooses Board on a phone and List in a separate desktop browser profile
- **THEN** each profile restores its own choice on reopening
- **AND** moving between projects in one mounted panel preserves that panel's choice
- **AND** the phone's explicit Board retains its goal, captions and two-row full-width label block
  on narrow frames

#### Scenario: Storage unavailable

- **WHEN** device storage is unsupported or a preference operation fails
- **THEN** the user can still switch presentations for the mounted panel
- **AND** neither change loading nor workflow access is blocked
- **AND** no instance-storage request is substituted

#### Scenario: Selection while storage is pending

- **WHEN** the user selects List before a pending preference read returns Board
- **THEN** List remains selected
- **WHEN** the user selects Compact before an older preference read returns
- **THEN** Compact remains selected

#### Scenario: Restore all three valid values

- **WHEN** a phone opens with a saved Board, List or Compact choice, including an existing
  Board/List value
- **THEN** that exact mode wins over the phone default without rewriting the preference
- **AND** reopening or resizing does not force Compact after an explicit selection

#### Scenario: Missing or invalid preference

- **WHEN** a phone's preference is absent, invalid or unreadable without a newer explicit selection
- **THEN** Compact remains its usable initial default without saving it automatically

#### Scenario: Rapid choices and layout updates

- **WHEN** the user selects Board, List and Compact rapidly
- **THEN** supported preference writes preserve that order and the last selection remains current
- **AND** resizing, theme or later host updates neither change the selection nor write a preference

### Requirement: List items prioritise activity names and actions

Every List item SHALL keep activity, name, optional labels and trailing actions on one horizontal
row. After native controls fit, the name SHALL take its natural width before labels receive any
remaining space immediately after it. Labels SHALL yield to zero before the name ellipsises,
retaining full accessible identity and Change activation even if constrained to zero width. No goal,
visible task count or progress block SHALL appear. The external Labels filter SHALL remain
available.

#### Scenario: Scan a populated item

- **WHEN** an active List item has a name and recorded labels with space after its native controls
- **THEN** its name uses its natural single-line width, without a fixed character budget
- **AND** one row of fitting ordered labels and passive `+N` begins immediately after the name with
  ordinary spacing rather than at an aligned label-column boundary
- **AND** remaining horizontal width is allocated without a fixed label limit or percentage split
- **AND** activity, name, labels and trailing actions share one line without smaller native targets
- **AND** no goal, visible completion text or progress graphic occupies that line or a lower row
- **AND** its goal and complete metadata remain available in Change
- **AND** searching for its goal still matches it

#### Scenario: Labels progressively yield space

- **WHEN** a List name grows, available width narrows, typography grows or recorded labels change
- **THEN** its preview shows the longest ordered prefix of whole labels fitting after the name,
  reserving the complete passive hidden-label count when needed
- **AND** optional labels yield before constraining the natural name width or native actions
- **AND** insufficient capacity never produces clipped badges, a clipped count or a second label row
- **AND** if even complete `+N` cannot fit, the whole preview yields with no reserved minimum
  preview width or empty label gap
- **AND** the name ellipsises only when it cannot fit even after the preview yields completely
- **AND** resizing, typography and retained reveal restore or reconcile capacity without additional
  data reads or width feedback from which badges are visible

#### Scenario: Compact label boundary

- **WHEN** the List container is at 640px width or below, independently of reported device
- **THEN** activity, name and primary destinations remain on one line without smaller
  activity/workflow targets
- **AND** labels use the same name-first capacity rule as wider rows rather than a blanket cutoff
- **AND** short names can leave room for whole badges or complete `+N`
- **AND** labels and their gap yield completely when the name and controls need that space
- **AND** labels remain available through Change and the external Labels filter
- **WHEN** more space becomes available after the name and controls
- **THEN** its one-row preview returns without selecting another mode or showing progress

#### Scenario: No recorded labels

- **WHEN** a List item has no recorded labels at any width
- **THEN** its name can use all width remaining after activity and applicable actions
- **AND** it is not limited to a character budget or followed by an empty label track or gap

#### Scenario: Archived list item

- **WHEN** an archived change is shown in List
- **THEN** its exact archived name opens its existing read-only Change view
- **AND** exact completion remains accessible without visible counts or progress
- **AND** its fitting label preview follows the natural name width and yields before the name
  truncates, at any container width
- **AND** it has no workflow or session-opening controls
- **AND** it reserves no empty action area
- **AND** with activity absent it reserves no empty activity track or gap, placing the name at
  Compact's matching content inset

### Requirement: List activity remains separate from accessible task completion

List SHALL expose exact task counts or `No tasks` accessibly without visible counts or progress
graphics. Qualifying activity SHALL retain outline green play, yellow pause or red filled-square
buttons. Otherwise the outline button SHALL show a neutral chain-link icon named
`Track in this chat`. Neither state SHALL imply tasklessness or completion, add a row border or show
a task ring.

#### Scenario: Running partially complete change

- **WHEN** a running change has six completed tasks out of ten
- **THEN** its row exposes `6 of 10 tasks complete` accessibly and shows a native outline green play
- **AND** it has no visible completion text, arc or progress block
- **AND** an activity-only update leaves its task counts unchanged

#### Scenario: Idle and failed are distinct

- **WHEN** an ordinarily completed session becomes idle
- **THEN** its retained slot offers Track without changing accessible task counts or removing links
- **AND** red filled square stop remains reserved for the existing failed outcome
- **AND** the native button outline remains, without an activity-dependent row border

#### Scenario: Change without tasks

- **WHEN** a waiting change has no tasks
- **THEN** its row exposes `No tasks` accessibly and shows a yellow pause activity control
- **AND** it has no progress graphic, progressbar role or invented 0%/`0 of 0` completion

#### Scenario: Idle taskless change

- **WHEN** a taskless change has no qualifying current activity
- **THEN** `No tasks` remains accessible and the Track slot retains name alignment
- **AND** Track is named accessibly and keyboard-reachable when its current-chat context is ready
- **AND** its accessible name and enabled tooltip read `Track in this chat`, using the chain-link
  icon
- **AND** unavailable Track uses native disabled behaviour
- **AND** no task progress or failed activity is invented

#### Scenario: Zero and fully complete tasks

- **WHEN** task counts are zero of ten or ten of ten
- **THEN** the row exposes `0 of 10 tasks complete` or `10 of 10 tasks complete` accessibly
- **AND** it invents no visible count, percentage or capacity-warning colour
- **AND** activity and tracking remain independent of task completion

### Requirement: List activity preserves existing session navigation

Active List items SHALL retain qualifying-session scope, urgency ordering and live updates.
Qualifying activity SHALL name and open the representative session. With no qualifying activity,
Track SHALL link the current existing chat without navigation or a sent prompt. The name SHALL open
Change separately; task completion SHALL NOT choose either the session or activity state.

#### Scenario: Several linked sessions

- **WHEN** a change has qualifying running and waiting sessions
- **THEN** its List activity shows waiting
- **AND** activating it opens the same representative session the Board card would open
- **AND** the name separately opens Change

#### Scenario: Activity-only update

- **WHEN** a qualifying session changes activity
- **THEN** the retained List slot updates its icon, accessible identity and applicable action
- **AND** it does not load Board or Change data

#### Scenario: Track from the List slot

- **WHEN** an unlinked List change offers Track and the user activates it in a ready current chat
- **THEN** it persists that chat's explicit change link without modifying or sending the draft
- **AND** the same membership and ordinary-chat activity rules as Card and Compact apply

### Requirement: List workflows retain primary destinations at narrow widths

Active List items SHALL retain the stage/profile-aware primary action and destination arrow, with
More before primary when secondary workflows or Untrack in this chat are available. Controls SHALL
stay on one row with unchanged captions. Labels and constrained names SHALL yield first; unavoidable
overflow SHALL scroll only within the action strip. Full buttons SHALL remain reachable by panning
and keyboard reveal. Workflow targets, destinations and guards SHALL remain unchanged.

#### Scenario: Narrow Apply row

- **WHEN** an in-progress change is shown at or below 640px panel width with Apply available
- **THEN** applicable More, Apply and its destination arrow remain reachable at the right on one
  line
- **AND** the main button keeps current-chat behaviour and the arrow keeps applicable new-chat and
  new-worktree destinations
- **AND** More exposes the same secondary workflows and destinations as full Card and Change, plus
  Untrack in this chat when the current chat has a matching link
- **AND** labels use only remaining capacity after the natural name and native controls, yielding
  completely rather than displacing the primary action
- **AND** the name truncates accessibly only after labels yield, while actions remain on one line

#### Scenario: Constrained names yield before labelled actions

- **WHEN** a constrained List row needs more width for its native activity and workflow controls
- **THEN** the name's minimum inline width yields, including its shared coarse-pointer 44px width
  floor, while its full accessible identity, Change-opening activation and keyboard focus remain
- **AND** its text uses ellipsis where it can be rendered and may be almost wholly truncated
- **AND** this name-only exception does not reduce activity, Track, More, primary or destination
  targets
- **AND** no minimum readable name width is claimed from a tiny remaining allocation

#### Scenario: Keep every supported primary caption at enlarged text

- **WHEN** List shows any of Propose, Fast-forward, Continue, Explore, Apply, Update, Verify or
  Archive at 311px, 320px or 360px frame width with a coarse pointer and 14px or 24px root text
- **THEN** its constrained native workflow buttons retain those exact full captions on one line,
  native font scaling/heights, 4px horizontal padding and at least 44×44px actual targets
- **AND** only the optional name-to-actions gap yields to zero while the 8px identity gap remains
- **AND** More retains the same positive 6px separation from primary as Card/Compact at every width,
  text size and scroll position; primary and destination remain joined without a gap
- **AND** controls do not overlap, wrap, substitute icon-only primaries, rename Fast-forward or clip
  their caption text inside the button
- **AND** when intrinsic actions still cannot fit after the name yields, only their local strip
  scrolls, with no whole-row or page overflow
- **AND** the retained name's accessible identity and keyboard focus remain even when visible text
  becomes too narrow to read or its width is zero

#### Scenario: Pan unavoidable action overflow without changing the row

- **WHEN** a constrained List row cannot fit its full native actions even with no name width
- **THEN** native horizontal action-strip scrolling is available, with some controls permitted to be
  outside its viewport until revealed
- **AND** panning can fully reveal More, the full labelled primary and the destination arrow
  individually without reducing their actual target sizes
- **AND** the activity/Track slot, 8px identity gap, row gutters and page remain outside that scroll
  area
- **AND** no action-strip scrolling is required when the intrinsic controls fit
- **AND** this exception does not change Card/Compact geometry or their label-folding rules

#### Scenario: Keyboard reveals each full action target

- **WHEN** Tab or Shift+Tab focuses More, the primary button or its destination arrow within an
  overflowing List action strip
- **THEN** the focused button is fully revealed within that strip, with its full caption and
  accessible name intact
- **AND** revealing it neither scrolls the page nor changes focus or dispatches a workflow
- **WHEN** resizing, typography or a presentation switch changes the focused control's allocation
- **THEN** the retained applicable control is fully revealed, or existing visible-equivalent focus
  recovery applies if it is removed

#### Scenario: Native menus escape the action scrollport

- **WHEN** the user opens More or a destination menu from a revealed action-strip trigger
- **THEN** its existing native menu remains visible and interactive outside the strip's clipping
  boundary
- **AND** native dismissal on scrolling, resizing and Escape remains, without automatically
  reopening the menu
- **AND** disabled, pending, unavailable and captured-context guards prevent obsolete actions
- **AND** opening, revealing or dismissing controls performs no workflow or data operation

#### Scenario: Guard first menu activation behind reveal scroll

- **WHEN** a user activates More or the destination arrow while focus reveal has queued a scroll of
  that List action strip
- **THEN** the first activation waits for the strip's actual scroll event before opening the native
  menu
- **AND** the captured control/context, connection, focus and enabled state must still be valid
- **AND** pending, disabled, changed-context, removed or obsolete-focus activation is discarded
- **AND** no global scroll suppression, timing guess or automatic menu reopening is introduced
- **AND** disposing the view discards its pending activation and local listeners

#### Scenario: Roomy desktop row

- **WHEN** List is shown at roomy desktop width above 640px
- **THEN** More and the primary split action retain their shared native presentation
- **AND** a label preview follows immediately after the natural name width and uses only remaining
  row capacity after the name and native actions
- **AND** no visible progress block is introduced

#### Scenario: Planning and archived rows

- **WHEN** planning and archived changes appear in the same list
- **THEN** the planning row uses its available primary workflow rather than a forced Apply
- **AND** More appears when secondary workflows or Untrack in this chat are available
- **AND** a profile with one workflow still has More when the current chat links to that change
- **AND** without either secondary workflows or Untrack there is no More target or reserved space
- **AND** the archived row has no workflow, Untrack or empty reserved action column

### Requirement: Compact presentation preserves accessible retained interaction

Task completion SHALL expose exact counts accessibly without depending on tooltips or visible
progress. Activity and Track SHALL have textual accessible meaning, not colour alone. Theme and
ordinary updates SHALL retain applicable controls and focus. Switching presentations SHALL preserve
shared-control focus or move it to a visible equivalent without activating an action.

#### Scenario: Inspect an indicator

- **WHEN** assistive technology encounters a partially complete active row
- **THEN** it can identify exact task counts separately from session activity
- **AND** disabling tooltips does not remove those accessible descriptions
- **AND** qualifying activity opens the representative session, Track links the current chat, and
  the name opens Change

#### Scenario: Update or change presentation with focus

- **WHEN** activity or theme changes while a list control has focus
- **THEN** the applicable control remains mounted and focused while enabled
- **WHEN** switching presentations removes a focused presentation-specific control
- **THEN** focus moves to its visible equivalent or the change name without triggering it
- **WHEN** the focused activity slot changes to an enabled Track
- **THEN** focus remains without activating Track
- **WHEN** Track becomes unavailable because the current context is not ready
- **THEN** it is disabled without activating any action

#### Scenario: Busy workflow and toolbar controls are not idle activity

- **WHEN** a focused workflow destination, New change or Archive all control becomes disabled or
  busy during an ordinary update
- **THEN** activity-specific focus recovery does not move focus to the change name, toolbar overflow
  or presentation controls
- **AND** the control retains its existing native focus behaviour

#### Scenario: Enlarged text on a phone

- **WHEN** List is viewed at 311px or 320px width, including an enlarged user text scale
- **THEN** names and primary destinations remain reachable on one line without whole-row or page
  overflow; only unavoidable action-strip overflow uses its local horizontal scroll route
- **AND** any fitting label preview stays on that line and yields before the name truncates
- **AND** no visible completion counts or progress blocks appear on that line or a lower row
- **AND** full names and exact counts remain accessible despite stronger name truncation
- **AND** activity/Track/workflow touch targets are not reduced to retain a single row; only the
  constrained name's minimum width may yield

#### Scenario: Compact indicator spacing preserves native targets

- **WHEN** List is shown at or below 640px panel width at reference touch text scale
- **THEN** its horizontal padding is 12px and activity-to-name gap is 8px, matching Compact and Card
- **AND** activity and Track use ordinary native small outline-button metrics on fine pointers
- **AND** Track and active play use the same native slot and preserve the same title start across
  presentations without changing Card/Compact body geometry
- **AND** activity/Track/workflow controls retain at least 44×44px targets on coarse pointers and
  grow with native text; the constrained List name alone may yield its minimum width
- **AND** the action viewport retains a visible trailing gutter and existing panel gutters, even
  when its contents require local scrolling
- **AND** the slot keeps taskless, idle and busy names aligned without an invisible active button
- **AND** archived names without activity reserve no activity or Track slot and match Compact's
  content inset

#### Scenario: Retain unavailable and stale information

- **WHEN** an existing summary becomes stale or unavailable
- **THEN** its existing disclosure and disabled-action rules remain visible and separate from counts
- **AND** List keeps its disclosure within the one-line item with the full message accessible
- **AND** failed reads are not converted into `No tasks` or invented fresh counts
