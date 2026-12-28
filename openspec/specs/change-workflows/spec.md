# change-workflows Specification

## Purpose

Connect the board, change cards and detail to OpenSpec's named workflows: create change scaffolds,
prepare goal-aware prompts unsent in the current chat, and launch sessions only when the user
explicitly chooses a new worktree or bulk archiving.

## Requirements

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

### Requirement: Select the first available stage candidate

Stage candidates SHALL be ordered: Planning Propose, Fast-forward, Continue, Explore; Ready Apply,
Update, Explore; In progress Apply, Verify, Update; Complete Archive, Verify. The first available
candidate SHALL be primary. Cards, detail, secondary menus and dispatch guards SHALL use the same
availability rule.

#### Scenario: Custom Planning profile

- **WHEN** the custom profile provides Fast-forward and Continue but Propose is not configured or
  installed
- **THEN** Fast-forward is primary and Continue is available through More
- **AND** both surfaces offer matching actions and destinations

#### Scenario: Availability changes before dispatch

- **WHEN** a retained action is no longer available when selected
- **THEN** it does not compose a prompt or create a session

### Requirement: Retain default actions when profile selection is unavailable

Until the profile is read, when the CLI rejects its read or reports no profile, or when no candidate
is available for a stage, that stage SHALL retain its default actions. A timeout, missing CLI or
malformed used profile output SHALL remain an error reported through existing read feedback. Refresh
SHALL obtain current profile and skill data without polling.

#### Scenario: CLI cannot report a profile

- **WHEN** the profile command is rejected or successfully reports no profile
- **THEN** the fixed default actions remain available

#### Scenario: No available action for a stage

- **WHEN** a custom profile provides only Fast-forward and no Ready skill is installed
- **THEN** Ready still offers its default Apply, Update and Explore set

#### Scenario: Malformed profile or operational failure

- **WHEN** the profile read times out, cannot start its CLI or returns malformed used data
- **THEN** the skills read reports an error rather than presenting that result as a valid profile

### Requirement: Fast-forward and Continue plan an existing change

Fast-forward SHALL request invocation of `openspec-ff-change` to complete the existing change's
remaining planning artefacts. Continue SHALL request `openspec-continue-change` to create only the
next ready artefact and stop. Both SHALL include the recorded goal when present, prohibit creating
another change and prohibit implementation.

#### Scenario: Finish an existing scaffold

- **WHEN** the user activates Fast-forward for a Planning change
- **THEN** the prompt directs the agent to start from that change's status rather than create it
  again or ask what to build
- **AND** current-chat preparation remains editable and unsent

#### Scenario: Continue one artefact

- **WHEN** the user activates Continue
- **THEN** the prompt requests only the next ready planning artefact and no application code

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

### Requirement: Propose completes the existing scaffold

The `propose` prompt SHALL identify the existing change by name, include its recorded goal when
present and explicitly call `openspec-propose` to finish planning that already-scaffolded change. It
SHALL instruct the agent to inspect status, preserve existing decisions and complete missing
planning artefacts using OpenSpec's artefact instructions. It SHALL ask the agent to inspect current
metadata, preserve any existing goal and establish and record a concise goal only when none exists.
The goal SHALL come from existing change context, with user clarification if that context is
insufficient. The prompt SHALL prohibit creating another change or implementing code and ask the
agent to explain a conflict if the skill requires new-change creation.

#### Scenario: Propose an empty or partially planned change

- **WHEN** the user chooses `propose` for an empty scaffold or one with an existing proposal
- **THEN** the prepared prompt contains explicit existing-change guidance, preserves existing
  decisions and asks for missing artefacts rather than a new change
- **AND** the extension itself neither writes planning artefacts nor starts implementation

#### Scenario: Propose a change without a recorded goal

- **WHEN** the user chooses `propose` for a change without a recorded goal
- **THEN** the prompt asks the agent to establish a concise goal from existing context and record it
  if current metadata still has no goal
- **AND** the prompt asks for user clarification if the goal is unclear, without supplying a
  fabricated goal or a literal null value
- **AND** composing the prompt does not write metadata

#### Scenario: Preserve an existing or newly recorded goal

- **WHEN** a change already has a goal, or an agent finds one recorded after the viewer last
  refreshed
- **THEN** the prompt directs the agent to preserve that goal
- **AND** a goal included by the viewer retains its text, including line breaks

### Requirement: Explore the goal from Planning and Ready changes

Every available Planning and Ready change SHALL offer Explore when included by the stage's
availability rule. Other stages SHALL NOT offer it. Its prompt SHALL name the change, include the
recorded goal when present and explicitly request `openspec-explore` to investigate the goal,
relevant code, options and trade-offs without file changes or implementation. Missing goals SHALL
NOT be invented.

#### Scenario: Explore a stated goal

- **WHEN** the user chooses Explore on a Planning or Ready change that offers it
- **THEN** an exploration prompt for that change and its stated goal is prepared
- **AND** stage, task counts and artefact counts remain unchanged

#### Scenario: State changes after rendering

- **WHEN** a change becomes In progress or Complete before its old Explore action dispatches
- **THEN** the stale action does not compose a prompt or start a session

#### Scenario: Legacy change without a goal

- **WHEN** the user explores or proposes a change with no recorded goal
- **THEN** the prompt names the change and requests clarification from existing context instead of
  inventing a goal or supplying a literal null
- **AND** only Propose asks the agent to record a missing goal once established
- **AND** Explore requests discussion without file changes

### Requirement: Workflow composition stays unsent and context-bound

Activating a workflow button SHALL prepare an editable, unsent prompt that replaces the open
composer's text, including a fresh-chat draft.

#### Scenario: Apply the workflow composition stays unsent and context-bound constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Prompts SHALL name the change and skill without directory or root paths. Apply SHALL direct
completion of pending tasks and reporting of verification and blockers; Verify SHALL compare
implementation with planning artefacts and report gaps without archiving; Archive SHALL check
archival prerequisites without assuming prior verification. The panel SHALL NOT mutate OpenSpec
files through workflow actions. Only the destinations `New chat` and `New worktree`, and
`Archive all`, SHALL create sessions.

#### Scenario: Compose without changing workflow state

- **WHEN** a workflow button replaces an existing composer draft or a fresh-chat draft
- **THEN** its named skill and relevant guidance are present, filesystem paths are absent, and no
  send or session-creation request occurs
- **AND** no card moves or tasks are marked complete merely from composition

#### Scenario: Context replacement or composition failure

- **WHEN** the host rejects composition or an unrelated context replaces its destination while
  composition is pending
- **THEN** a failure is shown only in the still-current relevant context and no action is replayed
  into the replacement context

#### Scenario: Run in the created worktree session

- **WHEN** the user chooses `New worktree` for a workflow and the host creates its session
- **THEN** the ordinary workflow prompt is sent only in that session as its first message
- **AND** the prompt contains no planning-root path, copying instruction, or special
  external-planning workflow

### Requirement: Choose a workflow destination from its arrow

Workflow destination arrows and per-change More in Board Card, Compact and List and in Change SHALL
use the pinned SDK dropdown when the host reports desktop and the existing host popover on phone,
tablet or unknown form factor.

The stage-default primary arrow SHALL open `Run <display label> in` with New chat, then New worktree
for Apply only. Tooltips SHALL describe current-chat preparation and only offered destinations. More
SHALL preserve existing labels and list remaining workflows in stage order, current chat then new
chat in separated groups, with no submenus or worktree entries. These choices SHALL be the same on
both surfaces. Opening or dismissing SHALL NOT compose, create or send. Unavailable or pending
launches SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the main-panel primary workflow or a secondary current-chat entry
- **THEN** that workflow replaces the composer draft without creating a session or worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens a main-panel workflow destination or More menu with the keyboard on either
  surface and dismisses without selecting
- **THEN** the menu offers native controls for keyboard navigation, selection and dismissal
- **AND** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** a retained main-panel menu belongs to a removed change or replaced context or stage
- **THEN** selecting an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress change uses the default sets and its More menu is opened in any Board
  presentation or in Change, on either surface
- **THEN** Verify's current-chat and new-chat entries precede Update's entries with a separator
- **AND** new-chat entries retain existing launch semantics and guards

#### Scenario: Keep detail controls unchanged

- **WHEN** an In progress change uses the default sets and is opened from its card
- **THEN** detail shows More followed by Apply
- **AND** More offers Verify before Update, with current-chat and new-chat destinations
- **AND** Apply's arrow offers New chat then New worktree
- **AND** delete and refresh keep their existing behaviour

#### Scenario: Use the same destination policy at every stage

- **WHEN** the user opens any card or detail workflow menu
- **THEN** Propose, Fast-forward, Continue, Explore, Update, Verify and Archive have no worktree
  destination
- **AND** Apply offers New chat then New worktree in both surfaces
- **AND** all offered workflows retain current-chat preparation and new-chat launch

#### Scenario: Select from a host popover on a phone

- **WHEN** a phone user opens a main-panel workflow menu
- **THEN** the host presents a native bottom sheet
- **AND** selecting an offered destination closes that opening and the existing owner dispatches the
  selected action at most once
- **AND** current-chat composition remains unsent
- **AND** explicit New chat and Apply's New worktree preserve existing launch and uncertain-outcome
  safeguards

### Requirement: Delegate worktree creation to the host

`New worktree` for a per-change workflow SHALL be available only for Apply and SHALL request one new
worktree and session through the host, using host defaults for the base and setup actions.

#### Scenario: Apply the delegate worktree creation to the host constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Apply SHALL name the worktree and branch after the change. The request SHALL target the originating
registered project, including from one of its worktrees. The extension SHALL NOT run Git, create
links, copy planning or bypass setup hooks. The host SHALL receive the workflow prompt with the
session request for automatic first-message sending, and the extension SHALL open the resulting
session in a still-current originating context.

#### Scenario: Create from a project or its worktree

- **WHEN** the user chooses `New worktree` for `apply` on `add-login` from a registered project or
  its worktree
- **THEN** the host is asked once for a new worktree named `add-login` in that project with its
  normal defaults and setup actions
- **AND** the resulting session opens with the sent Apply prompt for `add-login`

#### Scenario: Permission or project failure

- **WHEN** permission is denied or the originating registered project cannot be resolved
- **THEN** the extension reports the failure without dispatching creation against another directory
  or changing the current draft

### Requirement: Preserve partial worktree outcomes without blind retries

Creation failure, bootstrap failure, first-message failure, malformed results, and timeouts SHALL be
distinguished where the host provides evidence. A created worktree or session SHALL be retained and
identified to the user. The extension SHALL NOT automatically repeat creation, remove a partial
worktree, silently reuse a colliding name, or claim that timeout proves rollback. After partial or
uncertain creation, another creation attempt SHALL require fresh user intent and host-backed
inspection of known worktrees or sessions. Unrelated navigation during creation SHALL NOT be
overwritten by late navigation or composition.

#### Scenario: Bootstrap fails after worktree creation

- **WHEN** the host reports a retained worktree and bootstrap or session-creation failure
- **THEN** the extension identifies the partial outcome and does not dispatch a second creation
  request or delete that worktree

#### Scenario: Navigation changes during creation

- **WHEN** the user changes project or session before creation completes
- **THEN** the result does not replace that unrelated context or its draft, and any created resource
  remains available through the host

#### Scenario: Creation or submission outcome is uncertain

- **WHEN** creation times out or first-message submission fails after a session exists
- **THEN** the extension does not create another worktree as recovery and does not report successful
  submission without the host confirming the message was sent

### Requirement: Create a change scaffold from the board

The board SHALL offer `new change` when an OpenSpec context is resolved. It SHALL open a dialogue
asking for a change name and an optional goal. Names SHALL be lowercase letters or digits separated
by single hyphens; invalid input SHALL be reported in the dialogue without a request. Creation SHALL
make only the named scaffold in the originating context, recording the trimmed goal only when
non-empty. Success SHALL close the dialogue and reload the originating board. A draft or attempt
from one context SHALL NOT be submitted in a different context.

#### Scenario: Create a valid change

- **WHEN** the user submits a valid name and goal in the unchanged originating context
- **THEN** one scaffold with that trimmed goal is created, the dialogue closes and the board reloads

#### Scenario: Create without a goal

- **WHEN** the user submits a valid name with an empty or whitespace-only goal in the unchanged
  originating context
- **THEN** one scaffold without a recorded goal is created, the dialogue closes and the board
  reloads

#### Scenario: Reject invalid input

- **WHEN** the name is not hyphen-separated lowercase letters or digits
- **THEN** the dialogue shows the error and no creation request occurs

### Requirement: Reconcile uncertain creation without blind retries

A failed creation SHALL retain the draft and restore editing with only `Cancel` and `Create` after
pending work settles. The persistent error toast SHALL preserve the original error. Uncertain
outcomes SHALL receive one fresh original-context check and honest feedback, even if checking fails.
Another creation SHALL require explicit intent in the originating context, without automatic retry,
overwrite, inferred success or claimed rollback.

#### Scenario: Creation outcome is unknown

- **WHEN** the creation response is lost after dispatch
- **THEN** the viewer reads one fresh original-context listing without dispatching another creation
- **AND** after that read settles the draft is editable with only Cancel and Create, whether a
  matching change is listed, absent or the read fails
- **AND** the persistent error toast explains that creation was not confirmed and reports the
  check's result without claiming that this attempt created any matching change

#### Scenario: Existing name is rejected

- **WHEN** creation fails because the submitted name already exists
- **THEN** the error toast retains the duplicate-name explanation
- **AND** if that failure is classified as uncertain the internal check still runs once, without
  replacing the useful error with generic uncertainty
- **AND** the settled dialogue retains both entered values and offers only Cancel and Create, with
  editable fields rather than a conditional recovery workflow
- **AND** the existing change is neither modified nor opened automatically

#### Scenario: Known rejection returns directly to editing

- **WHEN** the service reports a known creation rejection before writing
- **THEN** no reconciliation listing or automatic creation retry occurs
- **AND** the persistent error toast shows that rejection and the draft remains editable with only
  Cancel and Create

#### Scenario: Matching change is found after an uncertain outcome

- **WHEN** the fresh original-context listing contains the submitted name
- **THEN** the error toast states that a matching change exists without attributing it to this
  attempt
- **AND** the dialogue returns to editing without inspection controls, navigation or rollback
- **AND** the user can edit the draft and explicitly submit a new attempt

#### Scenario: No matching change is found after an uncertain outcome

- **WHEN** the fresh original-context listing does not contain the submitted name
- **THEN** the error toast reports that no matching change was found without claiming rollback
- **AND** the dialogue returns to editing and makes no additional creation request until the user
  explicitly submits again

#### Scenario: Internal check fails

- **WHEN** the listing used to check an uncertain creation fails
- **THEN** the persistent error toast retains the creation error, explains that the outcome could
  not be checked and advises manual inspection before another attempt
- **AND** the fields and Create become available again in the original context without a Retry read
  action or an unresolved-attempt lockout
- **AND** the failed read does not trigger another automatic listing or creation request

#### Scenario: Repeated activation while pending

- **WHEN** creation or its internal outcome check is pending
- **THEN** another Create activation cannot dispatch a second creation
- **AND** field editing remains disabled until the pending work settles, while Cancel or Escape can
  close the dialogue without claiming to undo the request

#### Scenario: Dismiss and reopen a failed draft

- **WHEN** the user closes a settled failed-creation dialogue using Cancel or Escape and reopens New
  change in the same context
- **THEN** the entered name and goal are retained and editable, with only Cancel and Create
- **AND** reopening alone does not repeat creation or reconciliation

#### Scenario: Retry after editing

- **WHEN** the user edits a failed draft and explicitly activates Create in its originating context
- **THEN** exactly one new creation attempt uses those edited values
- **AND** a repeated identical failure is reported again rather than silently suppressed
- **AND** a confirmed success retains the normal success, dialogue-close and board-refresh behaviour

#### Scenario: Context changes during an uncertain attempt

- **WHEN** the selected project or planning context changes while creation or its check is pending
- **THEN** reconciliation still reads only the original context
- **AND** the original draft cannot be submitted in the replacement context
- **AND** the late result neither opens a matching change nor refreshes the replacement board as
  successful creation
- **AND** feedback identifies the original context when needed, and settled draft handling retains
  the existing context boundary rather than carrying old inputs into a new project

### Requirement: Confirm bulk archiving from the board

The board SHALL offer `Archive all` immediately before `New change` at the right end of its bottom
bar, using a native secondary button, an archive icon and the same small control size.

#### Scenario: Apply the confirm bulk archiving from the board constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL target completed active changes across the board, independently of text search and label
filtering. The action SHALL be disabled without a resolved OpenSpec context, while the board is
loading, when no available Complete change is known, or while a launch is pending. Activation SHALL
open an accessible confirmation dialogue explaining that it creates a new session and submits a
prompt, skips unfinished changes and leaves the board open. Controls SHALL be labelled `Cancel` and
`Start archiving`. Cancellation, including Escape, SHALL create no session and submit no prompt.

#### Scenario: Confirm or cancel

- **WHEN** the user activates `Archive all`
- **THEN** the dialogue opens without creating a session or submitting a prompt
- **AND** only `Start archiving` authorises the launch; `Cancel` or Escape dismisses it without
  effects

#### Scenario: Filtered or empty board

- **WHEN** search or a label condition hides a completed change
- **THEN** neither restriction narrows the bulk operation
- **AND** a board without any available Complete change has a disabled `Archive all` action

### Requirement: Launch one context-bound archive session

Archive all SHALL launch from the confirmed context and rely on OpenChamber for clean-success
feedback.

#### Scenario: Apply the archive launch constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Confirmation SHALL create one new session in the originating selected project/worktree without
creating a worktree, submit the bulk prompt as its first message and preserve the current
board/page, session selection and composer draft. The extension SHALL reject an obsolete
confirmation if its directory or OpenSpec context changed before dispatch. Repeated activation
during a pending launch SHALL NOT create another session. Late responses SHALL NOT cause navigation,
redispatch or extension feedback in a replacement context. For a fully successful launch,
OpenChamber's success toast SHALL be the only success toast. Launch feedback SHALL NOT claim that
any changes have already been archived. Board content SHALL continue to update only through
existing initial/context loads and explicit Refresh, not polling or agent completion events.

#### Scenario: Submit while preserving the board

- **WHEN** the user confirms in the unchanged originating context
- **THEN** one session is created there with the submitted bulk archive prompt
- **AND** the board stays open and the current draft and selected session remain unchanged
- **AND** a fully successful launch shows one host success toast and no extension success toast

#### Scenario: Context changes or repeated clicks

- **WHEN** the context changes before confirmation, or the user repeats a pending launch
- **THEN** no additional session is created from that confirmation or repeated activation
- **AND** a response after unrelated navigation does not navigate back or replay the launch

#### Scenario: Launch succeeds only in part or its result is unknown

- **WHEN** a prompt fails to submit, its workflow reference cannot be saved, the launch is refused
  or its outcome is uncertain
- **THEN** the extension preserves distinct, actionable feedback for that outcome according to the
  partial and uncertain launch rules

### Requirement: Bulk archive prompts exclude unfinished changes

The submitted prompt SHALL request a fresh active-change listing in the session's OpenSpec context,
inspection of current status and CLI-reported task completion, and sequential use of
`openspec-archive-change` for completed changes only. Completion SHALL require every applicable
planning artefact to be done or explicitly skipped and a positive task total with all tasks
complete. The prompt SHALL NOT treat a Complete card as proof of verification. It SHALL exclude
unfinished, unavailable or unreadable changes rather than permit archiving them with an
incomplete-work override. It SHALL preserve the archive workflow's spec-sync assessment, user
choices and blockers. It SHALL request a final report of archived, skipped and blocked changes, and
no mutation when none qualify.

#### Scenario: Completion changed since board load

- **WHEN** a previously Complete change now has incomplete tasks or artefacts
- **THEN** the prompt requires it to be skipped rather than archived with a warning override

#### Scenario: Several completed changes affect the same capability

- **WHEN** multiple changes qualify for archival
- **THEN** the prompt requests sequential processing and fresh sync assessment for each change
- **AND** it does not bypass required user choices or unresolved sync blockers

### Requirement: Report partial or uncertain session launch outcomes

The extension SHALL distinguish a submitted first message from a created session whose send was
skipped, failed or lacked a model. Known session identifiers SHALL be included in failure feedback
so users can find an existing session. Failure to save the session's linked item SHALL be reported
without incorrectly describing a sent prompt as unsent. A timeout or lost response SHALL be
described as an uncertain outcome, not rollback. The extension SHALL NOT automatically retry
creation or submission, and SHALL direct the user to inspect sessions before intentionally starting
another launch.

#### Scenario: Session exists but sending failed

- **WHEN** creation returns a session identifier with a first-message failure
- **THEN** feedback identifies the existing session and states that submission did not succeed
- **AND** no automatic creation or send retry occurs

#### Scenario: Launch response is lost

- **WHEN** launch times out or its outcome cannot be established
- **THEN** feedback warns that a session or submitted prompt may already exist and asks the user to
  inspect sessions before another launch
- **AND** the extension does not automatically retry

### Requirement: Workflow prompts explicitly request skill invocation

Every generated workflow prompt SHALL ask the agent in ordinary prose to load and invoke the named
OpenSpec skill through its skill tool. The extension SHALL preserve user goal text, workflow
guidance, change identity, destinations and approval boundaries, and SHALL request rather than claim
invocation.

#### Scenario: Keep invocation independent of host injection

- **WHEN** the extension generates a workflow instruction
- **THEN** it uses bare skill names, not slash commands or dollar-prefixed mentions
- **AND** it asks for invocation before the workflow without relying on host skill injection
- **AND** it does not claim that the skill was loaded

#### Scenario: Prepare a per-change workflow

- **WHEN** a user prepares Explore, Propose, Apply, Verify or Archive in the current chat
- **THEN** the editable, unsent prompt explicitly requests loading and invoking `openspec-explore`,
  `openspec-propose`, `openspec-apply-change`, `openspec-verify-change` or `openspec-archive-change`
  respectively through the agent's skill tool
- **AND** the generated workflow instruction uses neither a slash command nor a dollar mention
- **AND** the existing change-specific guidance and recorded goal or progress remain present

#### Scenario: Apply in a new worktree

- **WHEN** a user explicitly chooses new-worktree Apply
- **THEN** the submitted first message contains the same ordinary Apply prompt used for current-chat
  preparation, including the explicit request to invoke `openspec-apply-change`
- **AND** skill invocation does not depend on composer processing

#### Scenario: Archive completed changes in bulk

- **WHEN** a user confirms archive all
- **THEN** the submitted prompt explicitly requests loading and invoking `openspec-archive-change`
  through the agent's skill tool for qualifying changes sequentially
- **AND** fresh completion checks, skips, spec-sync assessment, user choices and reporting remain
  required

### Requirement: Run a workflow in a new chat

`New chat` SHALL create one session in the originating selected project or worktree without creating
a worktree, submit the workflow prompt as its first message and open that session in a still-current
originating context. The existing partial and uncertain launch rules SHALL apply. The extension
SHALL NOT retry creation or submission automatically.

#### Scenario: Run apply in a new chat

- **WHEN** the user chooses `New chat` for `apply` on `add-login`
- **THEN** one session is created in the current project with the Apply prompt for `add-login` sent
  as its first message, and that session opens

### Requirement: Update revises planning without implementing

The `update` prompt SHALL name the change, include its recorded goal when present and explicitly
call `openspec-update-change` to revise and reconcile the change's planning artefacts. It SHALL
prohibit implementing tasks or editing code.

#### Scenario: Update an In progress change

- **WHEN** the user chooses `update` on an In progress change
- **THEN** the prompt asks the agent to revise that change's planning artefacts and not to implement
  tasks

### Requirement: Warn about missing workflow skills

Skills that differ from the profile SHALL be reported only by Project's skills alert, defined in
`project-overview`, which offers Sync and explains when update cannot install missing skills.
Missing-skill repair SHALL NOT use Settings setup or initialise an existing root. Buttons SHALL have
no missing-skill icons, descriptions or tooltips. Change and Board SHALL show no missing-skill
notification. Existing pending and context guards SHALL remain.

#### Scenario: Verify skill missing

- **WHEN** the profile configures Verify, its skill is not installed and the user opens Project
- **THEN** Project's skills alert reports that skills are out of sync and offers Sync
- **AND** Change and workflow controls show no missing-skill notification
- **AND** activating Verify still prepares its prompt

### Requirement: Project and bulk workflow references identify their installation

Project-workflow and Archive all session references SHALL identify the panel declared by the
installation that launched them. Renaming an installation SHALL NOT change the referenced project
scope, workflow prompt, launch destination or partial-outcome behaviour.

#### Scenario: Archive from a renamed installation

- **WHEN** a user confirms Archive all in a deliberately renamed installation
- **THEN** the created session's extension reference identifies that installation
- **AND** the current draft, selected session and board remain preserved as required by the bulk
  workflow

#### Scenario: Retained project workflow reference

- **WHEN** project authoring is enabled in a separately accepted build and launches a project
  workflow
- **THEN** its session reference identifies that build's declared panel
- **AND** this identity fix does not itself enable project authoring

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
no-automatic-retry safeguards SHALL apply. Refresh SHALL preserve dispatched launch outcomes.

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

#### Scenario: Launch outcome arrives during Refresh in the original context

- **WHEN** a dispatched Work Status launch returns or fails during an existing Refresh and the
  originating scope and chat survive
- **THEN** after Refresh confirms the originating scope, confirmed successful submission opens
  the destination once, or an actionable partial or uncertain outcome is reported once with known
  resource identifiers
- **AND** completion clears pending state without an extra read, automatic retry or duplicate host
  confirmation

#### Scenario: The original launch context does not survive

- **WHEN** a read discovers the originating root or planning target was replaced, or the user leaves
  the originating chat even if they later return to it
- **THEN** the obsolete launch outcome does not navigate or issue extension feedback in the
  replacement context
- **AND** the obsolete launch does not leave an action pending in the current context

### Requirement: Workflow menu selections retain owner authority

A menu selection SHALL act at most once through its live owner if the captured opening, trigger,
view, reported form factor, workflow context and stage still apply and the choice is still offered
and enabled. Desktop dropdown selections SHALL reach the owner directly. Host popovers SHALL retain
the existing selection relay; child data SHALL NOT independently authorise composition or launch.

#### Scenario: Chat or planning context changes while a menu is open

- **WHEN** the project, chat, directory, OpenSpec root, planning target or installation changes
  before dispatch
- **THEN** the old menu's selection cannot compose, create, send or navigate in the replacement
  context
- **AND** a late response does not reopen or redispatch that selection

#### Scenario: Choice becomes unavailable

- **WHEN** a change is removed, archived, unavailable, changes stage, loses an offered workflow or
  begins a pending launch before selection dispatch
- **THEN** the old selection does not act
- **AND** cached menu choices are not treated as current availability

#### Scenario: Duplicate, unknown or replacement selection

- **WHEN** a selection repeats, names an unoffered choice, arrives after dismissal or belongs to a
  replaced opening
- **THEN** it performs no workflow operation
- **AND** another live opening and its captured actions remain unaffected

#### Scenario: Select a desktop workflow action

- **WHEN** a user selects an enabled destination or More item in a valid desktop Board or Change
  dropdown
- **THEN** the live owner accepts it once using the same action and guards as the host popover
- **AND** no host popover frame or selection relay is used

#### Scenario: Child loading is presentation only

- **WHEN** the host loads or rethemes a workflow popover
- **THEN** it renders only the captured menu presentation
- **AND** it does not independently load the board, infer a workflow target, prepare a prompt,
  create a session or submit a message

### Requirement: Avoid duplicate ordinary launch confirmations

For ordinary New chat and New worktree launches, the extension SHALL omit a confirmation when the
host already confirms the same outcome. It SHALL retain useful feedback for outcomes the host does
not confirm, including distinct prompt, worktree, linking and navigation results when applicable.

#### Scenario: Host confirms the same launch outcome

- **WHEN** New chat or New worktree completes and the host confirms an outcome with its own toast
- **THEN** the extension does not issue another toast confirming that same outcome

#### Scenario: Host confirms creation but leaves a distinct outcome unreported

- **WHEN** the host reports creation but gives no useful prompt, linking or navigation feedback
- **THEN** the extension retains applicable feedback for that distinct outcome
- **AND** it does not imply that a failed, partial or uncertain launch fully succeeded

### Requirement: Resolve the originating registered project

Workflow launches and Work Status SHALL resolve the current checkout to its exact registered
project root when there is one. Otherwise they SHALL require a unique worktree owner across all
registered projects, without exhausting the host's subscription capacity. Incomplete worktree
inspection SHALL NOT count as empty.

#### Scenario: Registered project root

- **WHEN** the checkout matches exactly one registered project root
- **THEN** that project is selected without consulting other projects' worktree lists

#### Scenario: Worktree in a large workspace

- **WHEN** Work Status opens on a worktree owned by the last of 105 registered projects whose
  worktree lists are initially loading
- **THEN** Work Status resolves the owning project within the host's 32-subscription limit
- **AND** temporary discovery subscriptions are released and Work Status continues tracking
  the current chat

#### Scenario: Ownership is ambiguous or unconfirmed

- **WHEN** multiple projects claim the checkout as a worktree, or a required worktree read fails
  or times out
- **THEN** neither a new chat nor a new worktree is requested
