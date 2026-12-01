# Spec Delta

## ADDED Requirements

### Requirement: Offer the workflows the user's OpenSpec profile provides

The board SHALL read the user's global OpenSpec profile with its skills read, on the same loads. A
workflow SHALL be available when the profile configures it or its skill is installed. Each stage
SHALL offer its available candidates in this order, the first as its default: Planning `Propose`,
`Fast-forward`, `Continue`, `Explore`; Ready `Apply`, `Update`, `Explore`; In progress `Apply`,
`Verify`, `Update`; Complete `Archive`, `Verify`.

#### Scenario: Core profile

- **WHEN** the profile is `core` and `openspec-verify-change` is not installed
- **THEN** In progress offers `Apply`, `Update` and Complete offers only `Archive`
- **AND** Complete's card shows no `More` control
- **AND** this holds even when the global config's `workflows` lists `verify`, because `core`
  always means OpenSpec's core list

#### Scenario: Fast-forward configured without Propose

- **WHEN** the custom profile configures `ff` and `continue` but not `propose`, and
  `openspec-propose` is not installed
- **THEN** Planning's default is `Fast-forward`, and `More` offers `Continue` and any other available
  Planning workflow

#### Scenario: Installed skill outside the profile

- **WHEN** the profile is `core` and `openspec-verify-change` is installed
- **THEN** Complete offers `Archive` and `Verify`

### Requirement: Fall back to the default actions

Until the profile is read, when the CLI rejects `openspec config list --json` or reports no
profile, or when a stage would offer no workflow, that stage SHALL offer its default set from "Use
OpenSpec workflow vocabulary consistently". A CLI timeout, a missing CLI or malformed profile output
SHALL fail the skills read. The board SHALL offer no control of its own to change the set.

#### Scenario: CLI cannot report a profile

- **WHEN** `openspec config list --json` exits with an error or reports no `profile`
- **THEN** every stage offers its default set

#### Scenario: Profile offers nothing for a stage

- **WHEN** the custom profile configures only `ff` and no Ready skill is installed
- **THEN** Ready offers `Apply`, `Update`, `Explore`

### Requirement: Fast-forward and Continue plan the existing change

The `ff` prompt SHALL ask the agent to invoke `openspec-ff-change` for the named change, state that
the change exists and must not be created again, and create its remaining planning artefacts until
it is ready to apply. The `continue` prompt SHALL invoke `openspec-continue-change` and create the
next ready planning artefact, then stop. Both SHALL include the recorded goal when present and
SHALL prohibit implementing code.

#### Scenario: Fast-forward a Planning change

- **WHEN** the user chooses `Fast-forward` on a Planning change
- **THEN** the unsent prompt invokes `openspec-ff-change` for that change and does not ask for a new
  change

## MODIFIED Requirements

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL offer the workflow sets in "Offer the workflows the user's OpenSpec profile
provides". The default sets, listing the stage default first here, are: Planning `Propose`,
`Explore`; Ready `Apply`, `Update`, `Explore`; In progress `Apply`, `Verify`, `Update`; Complete
`Archive`, `Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

These display labels SHALL not change lowercase workflow identifiers, skills or prompt text; `ff`
SHALL display as `Fast-forward`. Active cards and detail SHALL show only the stage-default workflow
as a primary split button and one secondary `More` menu for the remaining workflows; a stage with
one workflow SHALL show no `More`. Both surfaces' workflow controls SHALL be right-aligned, with
`More` before the primary split button in visual and keyboard order. `More` SHALL be a single
plain-text button without a disclosure arrow or internal separator. Its accessible name SHALL remain
`More`. Detail's footer SHALL preserve its existing delete and refresh controls
separately from the workflow controls. Stage headings and badges SHALL use Planning, Ready, In
progress and Complete. Refresh on every view SHALL be an icon-only control named `Refresh`. Standard
artefact labels SHALL remain Proposal, Specs, Design and Tasks; custom artefact identifiers SHALL
remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** both surfaces expose secondary workflows through `More` rather than separate split buttons
- **AND** `propose`, `ff`, `continue`, `explore`, `apply`, `update`, `verify` and `archive` call
  `openspec-propose`, `openspec-ff-change`, `openspec-continue-change`, `openspec-explore`,
  `openspec-apply-change`, `openspec-update-change`, `openspec-verify-change` and
  `openspec-archive-change` respectively

#### Scenario: Match secondary-before-primary placement

- **WHEN** a user views an active card or detail with the default workflow sets on desktop or at a
  narrow width
- **THEN** `More` precedes the stage-default primary split button at the workflow row's right edge
- **AND** tab order follows that visual order and controls fit without horizontal overflow
- **AND** the primary workflow is Propose for Planning, Apply for Ready and In progress, and Archive
  for Complete
- **AND** More lists Explore for Planning, Update then Explore for Ready, Verify then Update for In
  progress, and Verify for Complete

#### Scenario: Disclose More without splitting it

- **WHEN** a user activates `More` by pointer, touch or keyboard
- **THEN** the secondary-workflow menu opens from one focusable plain-text button named `More`
- **AND** More has no disclosure arrow or internal divider, while the primary split button retains
  its arrow and divider

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** refresh shows only its icon and has the accessible name and tooltip `Refresh`

### Requirement: Warn about missing workflow skills

Missing skills for the workflows the board offers SHALL be named only in the Project view's shared
optional top alert, with `openspec config profile`, then `openspec update` as setup guidance.
Workflow buttons SHALL have no missing-skill icons, descriptions or tooltips. The individual change
view SHALL show no missing-skill notification. The Board SHALL show no missing-skills banner.
Workflows and arrows SHALL retain ordinary pending/context guards.

#### Scenario: Verify skill missing

- **WHEN** the profile configures `verify`, `openspec-verify-change` is not installed and the user
  opens Project
- **THEN** Project's top alert names the missing skill and both commands
- **AND** the individual change view and workflow buttons show no missing-skill notification
- **AND** activating `verify` still prepares the Verify prompt

### Requirement: Explore the goal from Planning and Ready changes

Every available Planning and Ready change SHALL offer `explore` when that stage's workflows from
"Offer the workflows the user's OpenSpec profile provides" include it. Other stages SHALL NOT offer
it.
The prompt SHALL name the change, include the recorded goal when present and explicitly call
`openspec-explore` to investigate the goal, relevant code, options and trade-offs. It SHALL request
discussion without file changes or implementation. Missing goals SHALL NOT be invented: the prompt
SHALL direct the agent to inspect existing context and clarify the goal if necessary.

#### Scenario: Explore a stated goal

- **WHEN** the user chooses `explore` on a Planning or Ready change that offers it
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

### Requirement: Choose a workflow destination from its arrow

The stage-default primary workflow button on both surfaces SHALL have an arrow opening a menu named
`Run <display label> in`. Every workflow SHALL offer `New chat`; only Apply SHALL also offer
`New worktree`, after `New chat`. Each button's tooltip SHALL describe current-chat preparation and
only the destinations its arrow actually offers.

On cards and detail, `More` SHALL open one flat menu containing each remaining stage workflow's
destinations, in stage workflow order. Each group SHALL contain `<Workflow> in current chat`
followed by `<Workflow> in new chat`, with separators between workflow groups and no nested
submenus. Since Apply is always a stage default when available, `More` SHALL have no new-worktree
entries.

Menus SHALL use host-consistent controls with keyboard operation and dismissal. Opening or
dismissing a menu SHALL NOT compose, create or send anything. Unavailable changes, and repeated
launches while one is pending, SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the primary workflow button itself or chooses a secondary workflow's
  current-chat entry from `More`
- **THEN** that workflow prompt replaces the current composer draft without creating a session or
  worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens either an arrow menu or `More` with the keyboard and dismisses it without
  choosing an entry
- **THEN** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** an open arrow or `More` menu belongs to a removed change or a context or stage that has
  since been replaced
- **THEN** choosing an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress card's `More` menu is opened with the default workflow sets
- **THEN** its entries are `Verify in current chat`, `Verify in new chat`, a separator,
  `Update in current chat` and `Update in new chat`
- **AND** choosing a new-chat entry uses the existing launch semantics and guards

#### Scenario: Keep detail controls unchanged

- **WHEN** the user opens an In progress change from its compact card with the default workflow sets
- **THEN** detail shows More followed by the primary Apply split button
- **AND** More offers Verify's current-chat and new-chat entries before Update's entries
- **AND** Apply's arrow offers `New chat` then `New worktree`
- **AND** the footer retains its existing delete and refresh controls with their existing behaviour

#### Scenario: Use the same destination policy at every stage

- **WHEN** the user opens any card or detail workflow menu
- **THEN** Propose, Fast-forward, Continue, Explore, Update, Verify and Archive have no
  new-worktree destination
- **AND** Apply offers `New chat` then `New worktree` in both surfaces
- **AND** every existing stage workflow retains current-chat preparation and new-chat launch
