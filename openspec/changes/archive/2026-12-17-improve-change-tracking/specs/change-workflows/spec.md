# Spec Delta

## MODIFIED Requirements

### Requirement: Offer configured and installed workflows

The board SHALL read the server account's OpenSpec profile with installed skills on existing board
loads. A workflow SHALL be available when configured by that profile or when its skill is installed.
Core SHALL mean OpenSpec's core workflow set, regardless of a stored custom workflow list.

#### Scenario: Core without Verify

- **WHEN** the profile is core and Verify's skill is not installed
- **THEN** In progress offers Apply and Update, and Archive is the only Complete workflow
- **AND** an active Complete change linked to the current chat may still offer More for
  `Untrack in this chat`
- **AND** More is absent when neither secondary workflows nor Untrack are available
- **AND** Project does not warn that Verify is missing

#### Scenario: Installed skill outside the profile

- **WHEN** the profile is core and Verify's skill is installed
- **THEN** Verify remains available on In progress and Complete changes

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL offer available stage candidates from "Select the first available stage
candidate". Default sets, primary first, SHALL remain: Planning `Propose`, `Explore`; Ready `Apply`,
`Update`, `Explore`; In progress `Apply`, `Verify`, `Update`; Complete `Archive`, `Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Display labels SHALL not change lowercase workflow identifiers, skills or prompt text. Fast-forward
SHALL display as `Fast-forward` for the `ff` workflow. Active cards and detail SHALL show only the
first available stage candidate as a labelled primary split button. Card, Compact, List and detail
SHALL retain one secondary `More` menu at every width when secondary workflows or Untrack in this
chat are available. No More SHALL appear when neither is available, and archived cards/rows SHALL
have no workflow or Untrack controls. Workflow allocations SHALL remain trailing-aligned, with
`More` before primary in visual and keyboard order. Only unavoidable constrained List action-strip
overflow SHALL scroll locally, with full-button panning and keyboard reveal; captions SHALL remain
exact and single-line, never renamed or replaced by icon-only primaries. More SHALL remain a single
icon-only horizontal three-dot button without a disclosure arrow or internal separator, named
`More`, with a preference-aware tooltip. Detail's footer SHALL preserve its delete and refresh
controls separately from workflow controls. Stage headings and badges SHALL use Planning, Ready, In
progress and Complete. Refresh on every view SHALL be icon-only, named `Refresh`. Standard artefact
labels SHALL remain Proposal, Specs, Design and Tasks; custom artefact identifiers SHALL remain
supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views Card, Compact or List in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** secondary workflows use More rather than separate split buttons
- **AND** Propose, Fast-forward, Continue, Explore, Apply, Update, Verify and Archive request their
  corresponding named OpenSpec skills
- **AND** those eight primary captions remain exactly unchanged, fully labelled on a single line
  with native font scaling; Fast-forward has no shortened alias

#### Scenario: Match secondary-before-primary placement

- **WHEN** a user views active Card, Compact, List or detail with the default action sets
- **THEN** applicable More precedes the primary split button at the row's right allocation
- **AND** tab order follows that visual order without horizontal page overflow
- **AND** More and primary retain the shared positive 6px border-to-border gap in Card, Compact,
  List and the Change footer at every width, text size and scroll position, with More closed or
  open, while primary and destination remain joined without a gap
- **AND** primary is Propose for Planning, Apply for Ready and In progress, and Archive for Complete
- **AND** More lists Explore for Planning, Update then Explore for Ready, Verify then Update for In
  progress, and Verify for Complete
- **AND** applicable Untrack in this chat is separate from those unchanged workflow groups

#### Scenario: Disclose More without splitting it

- **WHEN** a user activates More by pointer, touch or keyboard
- **THEN** one focusable horizontal three-dot button named `More` opens the menu
- **AND** it has no visible More text, disclosure arrow or divider
- **AND** the primary split button keeps its existing arrow and divider

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** Refresh shows only its icon and keeps its accessible name and tooltip

#### Scenario: Retain native targets and disclosure guards

- **WHEN** the compact icon trigger is used with a coarse pointer, or its change is pending or
  replaced
- **THEN** its visible target remains at least 44×44px where interactive
- **AND** disabled, captured-menu, context, link-membership and workflow-availability guards apply
- **AND** opening or dismissing More neither composes nor launches a workflow nor untracks a change

#### Scenario: Compact and narrow List retain secondary controls

- **WHEN** Compact mode is selected at any width or List is at or below 640px panel width
- **THEN** applicable More remains in layout, keyboard navigation and the accessibility tree before
  primary
- **AND** the stage/profile-aware primary action and its destination arrow remain reachable
- **AND** Change retains the same secondary workflows and destinations
- **WHEN** full Board is selected on a phone
- **THEN** applicable More and primary destinations remain reachable without reducing native targets

#### Scenario: No secondary or archived workflows

- **WHEN** the current profile/stage offers only one workflow and Untrack is unavailable
- **THEN** its primary and destination arrow remain without More or reserved More space
- **WHEN** the current profile/stage offers only one workflow and the current chat links to the
  change
- **THEN** More remains available for Untrack in this chat
- **WHEN** an archived change is shown in any presentation
- **THEN** neither primary, More, Untrack nor a workflow destination is offered

#### Scenario: Reach full actions through exceptional List scrolling

- **WHEN** full native List actions cannot fit after optional labels, name width and the optional
  name-to-actions gap have yielded, preserving the More-to-primary gap
- **THEN** only the action strip permits native horizontal scrolling, not the whole row or page
- **AND** every button retains its full unchanged single-line caption, native font and at least
  44×44px coarse-pointer target, without overlap or internal label clipping
- **AND** controls need not be visible simultaneously, but native panning and keyboard focus reveal
  fully expose each More, primary and destination button
- **AND** Tab, Shift+Tab and resize/typography/mode reconciliation retain full visibility of the
  focused applicable trigger without scrolling the page or dispatching an action
- **AND** Card/Compact geometry, their label folding, roomy List labels and the toolbar remain
  outside this local-overflow exception

#### Scenario: Open a native menu after revealing its trigger

- **WHEN** a user activates More or the destination arrow while its focus reveal has queued a local
  action-strip scroll
- **THEN** that first activation waits for the strip's actual scroll event and is honoured only
  while the captured context, control, focus and enabled state remain valid
- **AND** an obsolete deferred activation neither opens a menu nor dispatches a workflow or Untrack
- **AND** the native menu remains visible and interactive outside the strip's clipping boundary
- **AND** native Escape, outside-scroll and resize dismissal remain without global scroll
  suppression, timing guesses or automatic menu reopening
- **AND** availability, pending, disabled and captured-menu guards remain unchanged

## ADDED Requirements

### Requirement: More offers current-chat Untrack separately from workflows

For an active change linked to the current chat, the shared change More menu SHALL include
`Untrack in this chat` independently of secondary workflow availability. It SHALL be a separate
non-workflow entry without launch destinations, after the workflow groups when present. It SHALL
obey current-link, readiness, pending and captured-context guards and be absent for unlinked or
archived changes.

#### Scenario: Linked single-workflow change

- **WHEN** an active linked change has a profile with only one workflow
- **THEN** More contains Untrack in this chat without inventing a secondary workflow
- **AND** primary and its supported destinations remain available in the layout for that surface

#### Scenario: Linked change with secondary workflows

- **WHEN** a linked change offers secondary workflows and the user opens More
- **THEN** the existing workflow groups retain their stage and destination order
- **AND** Untrack in this chat follows them as a separated non-workflow entry
- **AND** opening or dismissing More changes no link or draft

#### Scenario: Stale or unlinked change

- **WHEN** a change is unlinked, archived, unavailable or replaced before Untrack dispatches
- **THEN** no obsolete Untrack request is issued
- **AND** unrelated workflow availability is not inferred from a link

### Requirement: Work Status reuses per-change workflow semantics

Work Status rows SHALL use the same stage/profile availability, exact captions, primary selection,
secondary workflow order and destination rules as the main List. Current-chat actions SHALL prepare
unsent drafts and track through the same owned operation as Track in this chat; only explicit New
chat or Apply's New worktree SHALL create sessions. Shared context, pending, partial-outcome and
no-automatic-retry safeguards SHALL apply.

#### Scenario: Work Status menu presentation

- **WHEN** the user opens More in Work Status
- **THEN** one host popover lists the primary workflow's New chat, then New worktree for Apply only
- **AND** destination labels name the workflow, for example `Apply in new chat`
- **AND** applicable secondary workflows follow in their existing order and destination groups
- **AND** applicable `Untrack in this chat` is the final, separate non-workflow entry
- **AND** the main panel retains its split buttons and separate More choices

#### Scenario: Prepare Apply from Work Status

- **WHEN** a ready current-chat Work Status row offers Apply and the user selects its main action
- **THEN** the normal named workflow prompt replaces the current composer draft, editable and unsent
- **AND** the existing exact link is retained without attaching a composer chip or sending
- **AND** no session/worktree is created or task completed merely by composition

#### Scenario: Choose an explicit destination

- **WHEN** the user chooses New chat or Apply's New worktree from Work Status's More menu
- **THEN** the normal workflow launch targets the originating project and checkout as applicable
- **AND** its automatic change link, first-message submission, guarded navigation and partial or
  uncertain outcome handling match the main panel
- **AND** the host popover selection is validated in its originating context and dispatched at most
  once, rather than trusting a child frame's captured data as current authority

#### Scenario: Change state or chat changes before dispatch

- **WHEN** the stage, availability, current chat or planning context changes after a row renders
- **THEN** its obsolete workflow action is not composed or launched into the replacement context
