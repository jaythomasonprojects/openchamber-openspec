# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Explore the goal from a Planning change card`
- TO: `### Requirement: Explore the goal from Planning and Ready changes`
- FROM: `### Requirement: Select an Apply destination through a native menu`
- TO: `### Requirement: Choose a workflow destination from its arrow`

## MODIFIED Requirements

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL display these workflows, stage default first: Planning `Propose`, `Explore`;
Ready `Apply`, `Update`, `Explore`; In progress `Apply`, `Verify`, `Update`; Complete `Archive`,
`Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

These display labels SHALL not change lowercase workflow identifiers, skills or prompt text. The
stage default SHALL use the primary style and the others the secondary style. Stage headings and
badges SHALL use Planning, Ready, In progress and Complete. Refresh on every view SHALL be an
icon-only control named `Refresh`. Standard artefact labels SHALL remain Proposal, Specs, Design and
Tasks; custom artefact identifiers SHALL remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces show the same workflows for that stage
- **AND** `propose`, `explore`, `apply`, `update`, `verify` and `archive` call `openspec-propose`,
  `openspec-explore`, `openspec-apply-change`, `openspec-update-change`, `openspec-verify-change`
  and `openspec-archive-change` respectively

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** refresh shows only its icon and has the accessible name and tooltip `Refresh`

### Requirement: Explore the goal from Planning and Ready changes

Every available Planning and Ready change SHALL offer `explore`. Other stages SHALL NOT offer it.
The prompt SHALL name the change, include the recorded goal when present and explicitly call
`openspec-explore` to investigate the goal, relevant code, options and trade-offs. It SHALL request
discussion without file changes or implementation. Missing goals SHALL NOT be invented: the prompt
SHALL direct the agent to inspect existing context and clarify the goal if necessary.

#### Scenario: Explore a stated goal

- **WHEN** the user chooses `explore` on a Planning or Ready change
- **THEN** an exploration prompt for that change and its stated goal is prepared
- **AND** the stage, task counts and artefact counts remain unchanged

#### Scenario: State changes after rendering

- **WHEN** a change becomes In progress or Complete before its old `explore` action dispatches
- **THEN** the stale action SHALL NOT compose a prompt or start a session

#### Scenario: Legacy change without a goal

- **WHEN** the user explores or proposes a change with no recorded goal
- **THEN** the prompt names the change and requests clarification from existing context rather than
  supplying a fabricated goal or a literal null value
- **AND** only Propose asks the agent to record a missing goal once established
- **AND** Explore continues to request discussion without file changes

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

Every workflow button SHALL have an arrow that opens a menu headed `Run <display label> in` with
`New chat` and `New worktree`. The button's tooltip SHALL say that it adds the prompt to the current
chat and that the arrow runs it in a new chat or worktree. Menus SHALL use host-consistent controls
with keyboard operation and dismissal. Opening or dismissing a menu SHALL NOT compose, create or
send anything. Unavailable changes, and repeated launches while one is pending, SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates a workflow button itself rather than its arrow
- **THEN** the workflow prompt replaces the current composer draft without creating a session or
  worktree

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens a menu with the keyboard and dismisses it without choosing a destination
- **THEN** focus returns to the arrow and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** an open menu belongs to a removed change or a context or stage that has since been
  replaced
- **THEN** choosing either destination does not dispatch the obsolete action

### Requirement: Delegate worktree creation to the host

`New worktree` SHALL request one new worktree and session through the host, using host defaults for
the base and setup actions.

#### Scenario: Apply the delegate worktree creation to the host constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Apply SHALL name the worktree and branch after the change; other workflows SHALL use
`<change>-<workflow>`. The request SHALL target the originating registered project, including from
one of its worktrees. The extension SHALL NOT run Git, create links, copy planning or bypass setup
hooks. The host SHALL receive the workflow prompt with the session request for automatic
first-message sending, and the extension SHALL open the resulting session in a still-current
originating context.

#### Scenario: Create from a project or its worktree

- **WHEN** the user chooses `New worktree` for `verify` on `add-login` from a registered project or
  its worktree
- **THEN** the host is asked once for a new worktree named `add-login-verify` in that project with
  its normal defaults and setup actions
- **AND** the resulting session opens with the sent Verify prompt for `add-login`

#### Scenario: Permission or project failure

- **WHEN** permission is denied or the originating registered project cannot be resolved
- **THEN** the extension reports the failure without dispatching creation against another directory
  or changing the current draft

### Requirement: Confirm bulk archiving from the board

The board SHALL offer `Archive all` immediately before `New change` at the right end of its bottom
bar, using a native secondary button, an archive icon and the same small control size.

#### Scenario: Apply the confirm bulk archiving from the board constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL target completed active changes across the board, independently of search filtering. The
action SHALL be disabled without a resolved OpenSpec context, while the board is loading, when no
available Complete change is known, or while a launch is pending. Activation SHALL open an
accessible confirmation dialogue explaining that it creates a new session and submits a prompt,
skips unfinished changes and leaves the board open. Controls SHALL be labelled `Cancel` and
`Start archiving`. Cancellation, including Escape, SHALL create no session and submit no prompt.

#### Scenario: Confirm or cancel

- **WHEN** the user activates `Archive all`
- **THEN** the dialogue opens without creating a session or submitting a prompt
- **AND** only `Start archiving` authorises the launch; `Cancel` or Escape dismisses it without
  effects

#### Scenario: Filtered or empty board

- **WHEN** search hides a completed change
- **THEN** search does not narrow the bulk operation
- **AND** a board without any available Complete change has a disabled `Archive all` action

## ADDED Requirements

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

Missing workflow skills SHALL be named only in the Project view's shared optional top alert, with
`openspec config profile`, then `openspec update` as core setup guidance. Workflow buttons SHALL
have no missing-skill icons, descriptions or tooltips. The individual change view SHALL show no
missing-skill notification. The Board SHALL show no missing-skills banner. Workflows and arrows
SHALL retain ordinary pending/context guards.

#### Scenario: Verify skill missing

- **WHEN** `openspec-verify-change` is not installed and the user opens Project
- **THEN** Project's top alert names the missing skill and both commands
- **AND** the individual change view and workflow buttons show no missing-skill notification
- **AND** activating `verify` still prepares the Verify prompt
